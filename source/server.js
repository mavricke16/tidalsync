// TidalSync — serveur de synchronisation
// Lance : node server.js   (port par défaut 8787, ou variable PORT)
// Optionnel : TIDAL_CLIENT_ID / TIDAL_CLIENT_SECRET (developer.tidal.com) pour la recherche
// et les infos des morceaux ; COUNTRY=FR pour le pays du catalogue.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { randomUUID, randomInt } from 'node:crypto';
import { tidalApi } from './lib/tidalApi.js';
import { installGuard } from './lib/guard.js';
import * as discord from './lib/discord.js';
import { budget, startBudget, onBudgetChange, testAlert } from './lib/budget.js';
const guard = installGuard('TidalSync-Serveur');

const PORT = Number(process.env.PORT || 8787);
const VERSION = 3;
const rooms = new Map();
const REACTIONS = ['🔥', '❤️', '😂', '😮', '👏', '🎉', '💀', '🥶', '🕺', '😭'];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const now = () => Date.now();
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);
// Identifiant de morceau : numérique pour le catalogue, peut contenir des lettres pour les morceaux importés (Upload)
const idOk = (x) => /^[A-Za-z0-9_-]{1,64}$/.test(String(x ?? ''));
const normCode = (s) => clean(s, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, '');

function parseTrackRef(input) {
  const s = String(input ?? '').trim();
  const m = s.match(/(track|album|playlist|mix)\/([A-Za-z0-9-]+)/i);
  if (m) return { type: m[1].toLowerCase(), id: m[2] };
  if (/^\d+$/.test(s)) return { type: 'track', id: s };
  return null;
}

function newCode() {
  for (let n = 0; n < 1000; n++) {
    let c = '';
    for (let i = 0; i < 4; i++) c += CODE_CHARS[randomInt(CODE_CHARS.length)];
    if (!rooms.has(c)) return c;
  }
  return randomUUID().slice(0, 6).toUpperCase();
}

function newRoom({ code, name, isPublic = false, password = '' }) {
  return {
    code, name: name || `Salle ${code}`, isPublic, password, hostId: null, members: new Map(),
    queue: [], current: -1, ended: false, playing: false, startedAt: 0, pausedPos: 0,
    settings: { control: 'all', add: 'all', queueMode: 'normal', radio: false },
    radioSeed: null, chatSeq: 0,
    chat: [], history: [], skipVotes: new Set(), createdAt: now(), emptySince: 0,
  };
}

const position = (r) => (r.playing ? now() - r.startedAt : r.pausedPos);
const currentItem = (r) => (r.ended ? null : r.queue[r.current] || null);
const isHost = (r, m) => m && m.id === r.hostId;
const canControl = (r, m) => m && (isHost(r, m) || r.settings.control === 'all');
const canAdd = (r, m) => m && (isHost(r, m) || r.settings.add === 'all');

function roomSummary(r) {
  const it = currentItem(r);
  return {
    code: r.code, name: r.name, locked: !!r.password, members: r.members.size,
    names: [...r.members.values()].slice(0, 5).map((m) => m.name),
    playing: r.playing, nowPlaying: it ? { title: it.title, artist: it.artist, cover: it.cover } : null,
  };
}
const publicRooms = () => [...rooms.values()].filter((r) => r.isPublic && r.members.size > 0).map(roomSummary).sort((a, b) => b.members - a.members).slice(0, 50);

function publicState(r) {
  return {
    code: r.code, name: r.name, isPublic: r.isPublic, locked: !!r.password, hostId: r.hostId,
    settings: r.settings, allowAll: r.settings.control === 'all',
    members: [...r.members.values()].map((m) => ({ id: m.id, name: m.name, status: m.status, statusMsg: m.statusMsg, follow: m.follow, rtt: m.rtt ?? null, joinedAt: m.joinedAt, avatar: m.avatar ? m.avatar.ver : null, tidalName: m.tidalName || null })),
    queue: r.queue, current: r.current, ended: r.ended, playing: r.playing, startedAt: r.startedAt, pausedPos: r.pausedPos,
    waiting: r.waiting ? { uid: r.waiting.uid, ready: r.waiting.ready.length, total: r.members.size } : null,
    skipVotes: r.skipVotes.size, skipNeeded: Math.max(1, Math.ceil(r.members.size / 2)),
    history: r.history.slice(-40), searchAvailable: tidalApi.enabled, version: VERSION,
  };
}

function send(ws, msg) { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function broadcast(r, msg) { for (const m of r.members.values()) send(m.ws, msg); }
// Les changements d'état sont regroupés (un envoi par tranche de 50 ms au plus).
// Mode radio : quand il ne reste plus rien après le morceau en cours, on demande à l'hôte
// (son plugin Tidal) d'ajouter des morceaux similaires.
function checkRadio(r) {
  if (!r.settings.radio) return;
  const it = r.queue[r.current];
  if (!it || r.ended && !r.queue.length) return;
  if (r.queue.length - r.current - 1 > 0) return;
  if (r.radioSeed === it.uid) return;
  const host = r.members.get(r.hostId);
  if (!host) return;
  r.radioSeed = it.uid;
  const played = [...r.history.map((h) => h.id), ...r.queue.map((q) => q.id)].slice(-200);
  send(host.ws, { type: 'radioNeeded', seed: it.id, exclude: played });
}
function pushState(r) {
  checkRadio(r);
  if (r.pushTimer) return;
  r.pushTimer = setTimeout(() => { r.pushTimer = null; sendState(r); }, 30);
}
// Publication Discord automatique, faite par le serveur : chaque nouveau morceau est publié sur les webhooks
// que les membres ont activés (« publier automatiquement »), quel que soit l'hôte et même si sa page est fermée.
// On attend quelques secondes (titre, pochette et couleur arrivent des plugins), et on ne publie pas un morceau sauté aussitôt.
const AUTOPOST_DELAY = 6000;
function autoPostCheck(r) {
  if (!r.autoHooks?.size) return;
  const it = currentItem(r);
  if (!it || (!r.playing && !r.waiting)) return;
  if (r.autoPostUid === it.uid) return;
  r.autoPostUid = it.uid;
  clearTimeout(r.autoPostTimer);
  const uid = it.uid;
  let tries = 0;
  const fire = () => {
    const cur = currentItem(r);
    if (!cur || cur.uid !== uid || !rooms.has(r.code)) return; // déjà passé à autre chose
    if (!cur.title && tries++ < 3) { r.autoPostTimer = setTimeout(fire, 4000); return; } // titre pas encore connu
    for (const webhook of r.autoHooks.keys()) {
      const key = `${webhook.slice(-12)}:${uid}`;
      r.discordSent ??= new Map();
      if (r.discordSent.has(key)) continue;
      r.discordSent.set(key, now());
      if (r.discordSent.size > 200) r.discordSent.delete(r.discordSent.keys().next().value);
      discord.sendToDiscord(r, { kind: 'now', webhook, accent: r.accents?.get(uid) }).catch((e) => ({ ok: false, error: String(e?.message || e) })).then((out) => {
        if (out.ok) return;
        r.discordSent.delete(key);
        console.warn('Publication Discord automatique ratée :', out.error || out.status);
        // Webhook supprimé côté Discord : on arrête de l'utiliser, et on prévient la salle
        if (out.status === 404 || out.status === 401) { r.autoHooks.delete(webhook); sysChat(r, 'Le webhook Discord ne marche plus (supprimé ?) : publication automatique arrêtée. Remets-en un dans ⚙.', 'settings'); }
      });
    }
  };
  r.autoPostTimer = setTimeout(fire, AUTOPOST_DELAY);
}

// Envoi de l'état : la file et l'historique (le plus lourd) ne sont renvoyés que s'ils ont changé,
// aux plugins qui savent garder la version précédente (« delta »). Les anciens reçoivent tout, comme avant.
function sendState(r) {
  autoPostCheck(r);
  const full = publicState(r);
  const t = now();
  const qkey = JSON.stringify([full.queue, full.history]);
  let light = null;
  for (const m of r.members.values()) {
    if (m.delta && m.qkey === qkey) {
      light ??= JSON.stringify({ type: 'state', room: { ...full, queue: undefined, history: undefined, same: 1 }, serverNow: t });
      if (m.ws.readyState === 1) m.ws.send(light);
    } else {
      if (m.delta) m.qkey = qkey;
      send(m.ws, { type: 'state', room: full, serverNow: t });
    }
  }
}
function sysChat(r, text, kind = 'info') { addChat(r, { system: true, kind, text }); }
function addChat(r, entry) {
  const e = { ...entry, t: now() };
  r.chat.push(e); if (r.chat.length > 200) r.chat.shift();
  broadcast(r, { type: 'chat', entry: e });
}

// Attente de départ : quand un morceau est lancé, la salle attend que chacun l'ait chargé (« prêt »)
// avant de démarrer le chrono, pour que personne ne rate le début. 5 s au maximum.
const START_WAIT_MS = 5000;
function startItem(r, index, pos = 0, playing = true, wait = true) {
  const prev = r.queue[r.current];
  if (prev && !r.ended && index !== r.current) { r.history.push({ ...prev, t: now() }); if (r.history.length > 100) r.history.shift(); }
  r.current = index; r.skipVotes.clear(); r.ended = false;
  r.waiting = null;
  const it = r.queue[index];
  if (playing && it && wait && pos < 8000 && r.members.size > 1) {
    r.playing = false; r.pausedPos = pos; r.startedAt = now() - pos;
    r.waiting = { uid: it.uid, until: now() + START_WAIT_MS, ready: [] };
    return;
  }
  r.playing = playing && index >= 0;
  r.startedAt = now() - pos; r.pausedPos = pos;
}
function releaseWait(r, why) {
  if (!r.waiting) return;
  r.waiting = null;
  // Départ programmé 0,7 s dans le futur : chacun lance la lecture au même instant
  r.playing = true; r.startedAt = now() + 700 - r.pausedPos;
  (r.log ??= []).push(`${new Date().toISOString().slice(11, 23)} départ (${why})`);
  pushState(r);
}
function checkWait(r) {
  const w = r.waiting;
  if (!w) return;
  if (r.queue[r.current]?.uid !== w.uid) { r.waiting = null; return; }
  const ids = [...r.members.keys()];
  if (ids.every((id) => w.ready.includes(id))) return releaseWait(r, 'tout le monde est prêt');
  if (now() >= w.until) return releaseWait(r, 'délai dépassé');
}

function next(r, wait = true) {
  if (r.current + 1 < r.queue.length) startItem(r, r.current + 1, 0, true, wait);
  else { const prev = r.queue[r.current]; if (prev && !r.ended) r.history.push({ ...prev, t: now() }); r.playing = false; r.pausedPos = 0; r.ended = true; }
}

// Ordre des morceaux à venir : les épinglés (« juste après ») restent en tête, puis les plus votés,
// puis, en mode « chacun son tour », alternance entre les personnes qui les ont ajoutés.
const byVotes = (list) => list.map((it, i) => ({ it, i })).sort((a, b) => (b.it.votes?.length || 0) - (a.it.votes?.length || 0) || a.i - b.i).map((x) => x.it);
function reorder(r) {
  const start = r.current + 1;
  const head = r.queue.slice(0, Math.max(0, start));
  const upcoming = r.queue.slice(Math.max(0, start));
  const pinned = [];
  while (upcoming.length && upcoming[0].pinned) pinned.push(upcoming.shift());
  if (r.settings.queueMode !== 'fair') { r.queue = head.concat(pinned, byVotes(upcoming)); return; }
  const byUser = new Map();
  for (const it of upcoming) { const k = it.addedById || it.addedBy; if (!byUser.has(k)) byUser.set(k, []); byUser.get(k).push(it); }
  for (const [k, list] of byUser) byUser.set(k, byVotes(list));
  // Celui qui a ajouté le morceau en cours passe en dernier au prochain tour
  const curBy = (r.queue[r.current]?.addedById) || null;
  const order = [...byUser.keys()];
  if (curBy && order.includes(curBy) && order.length > 1) { order.splice(order.indexOf(curBy), 1); order.push(curBy); }
  const fair = [];
  for (let round = 0; fair.length < upcoming.length; round++) for (const k of order) { const it = byUser.get(k)[round]; if (it) fair.push(it); }
  r.queue = head.concat(pinned, fair);
}
const reorderFair = reorder;

function makeItem(t, member, pinned = false) {
  return {
    uid: randomUUID().slice(0, 8), id: String(t.id),
    title: clean(t.title, 200) || null, artist: clean(t.artist, 200) || null,
    cover: typeof t.cover === 'string' && /^https:\/\//.test(t.cover) ? t.cover : null,
    duration: Number(t.duration) > 0 ? Number(t.duration) : 0, addedBy: member.name, addedById: member.id, pinned, votes: [], addedAt: now(),
    ...(t.upload ? { upload: true } : {}),
  };
}

async function resolveTracks(ref, explicit, given) {
  if (Array.isArray(given)) return given.filter((t) => t && idOk(t.id)).slice(0, 500);
  if (explicit?.id && idOk(explicit.id)) return [explicit];
  if (!ref) return [];
  if (ref.type === 'track') {
    const meta = tidalApi.enabled ? await tidalApi.track(ref.id).catch(() => null) : null;
    return [meta || { id: ref.id }];
  }
  if (!tidalApi.enabled) throw new Error("Les liens d'album/playlist demandent une clé API Tidal sur le serveur. Colle un lien de morceau.");
  const list = await tidalApi.collection(ref.type, ref.id);
  if (!list.length) throw new Error('Aucun morceau trouvé dans ce lien.');
  return list;
}

// Après un redémarrage du serveur, le premier membre qui revient reconstruit la salle à l'identique.
function restoreRoom(code, snap, password) {
  const room = newRoom({ code, name: clean(snap.name, 40), isPublic: !!snap.isPublic, password });
  const st = snap.settings || {};
  room.settings = {
    control: st.control === 'host' ? 'host' : 'all', add: st.add === 'host' ? 'host' : 'all',
    queueMode: st.queueMode === 'fair' ? 'fair' : 'normal', radio: !!st.radio,
  };
  room.queue = (Array.isArray(snap.queue) ? snap.queue : []).slice(0, 2000).filter((t) => t && idOk(t.id)).map((t) => ({
    ...makeItem(t, { name: clean(t.addedBy, 24) || '?', id: clean(t.addedById, 16) }, !!t.pinned), uid: clean(t.uid, 16) || randomUUID().slice(0, 8), votes: [],
  }));
  room.current = Math.max(-1, Math.min(room.queue.length - 1, Number(snap.current) | 0));
  room.ended = !!snap.ended;
  const pos = Math.max(0, Number(snap.pos) || 0);
  room.playing = !!snap.playing && room.current >= 0 && !room.ended;
  room.startedAt = now() - pos; room.pausedPos = pos;
  room.history = (Array.isArray(snap.history) ? snap.history : []).slice(-40).filter((t) => t && t.id).map((t) => ({ ...makeItem(t, { name: clean(t.addedBy, 24) || '?', id: '' }), t: Number(t.t) || now() }));
  rooms.set(code, room);
  return room;
}

function enter(ws, member, roomRef, room, name) {
  if (room.members.size >= 50) return send(ws, { type: 'error', fatal: true, code: 'full', msg: 'Salle pleine.' });
  member.name = name; member.ws = ws; member.status = 'connecting'; member.joinedAt = now();
  room.members.set(member.id, member); room.emptySince = 0;
  if (!room.hostId || !room.members.has(room.hostId)) room.hostId = member.id;
  roomRef.room = room;
  send(ws, { type: 'welcome', you: member.id, code: room.code, chat: room.chat.slice(-60), reactions: REACTIONS, version: VERSION });
  sysChat(room, `${name} a rejoint la salle`, 'join');
  pushState(room);
}

async function handle(ws, member, roomRef, msg) {
  const r = roomRef.room;
  if (msg.type === 'ping') { if (Number(msg.rtt) >= 0) member.rtt = Math.min(9999, Math.round(Number(msg.rtt))); return send(ws, { type: 'pong', t: msg.t, s: now() }); }
  if (msg.type === 'listRooms') return send(ws, { type: 'rooms', rooms: publicRooms() });

  if (!r) {
    if (Array.isArray(msg.caps)) member.delta = msg.caps.includes('delta');
    if (budget.paused && (msg.type === 'create' || msg.type === 'join' || msg.type === 'hello')) return send(ws, { type: 'error', fatal: true, code: 'paused', msg: PAUSED_MSG() });
    const name = clean(msg.name, 24) || 'Anonyme';
    if (msg.type === 'create') {
      const code = newCode();
      const room = newRoom({ code, name: clean(msg.roomName, 40) || `Salle de ${name}`, isPublic: msg.isPublic !== false, password: clean(msg.password, 64) });
      rooms.set(code, room);
      return enter(ws, member, roomRef, room, name);
    }
    if (msg.type === 'join') {
      let room = rooms.get(normCode(msg.code));
      if (!room && msg.restore && typeof msg.restore === 'object' && normCode(msg.restore.code) === normCode(msg.code) && normCode(msg.code).length >= 3) {
        room = restoreRoom(normCode(msg.code), msg.restore, clean(msg.password, 64));
        enter(ws, member, roomRef, room, name);
        sysChat(room, 'Salle rétablie après un redémarrage du serveur', 'settings');
        return;
      }
      if (!room) return send(ws, { type: 'error', fatal: true, code: 'notFound', msg: 'Aucune salle avec ce code. Vérifie le code, ou crée une salle.' });
      if (room.password && room.password !== clean(msg.password, 64)) return send(ws, { type: 'error', fatal: true, code: msg.password ? 'badPassword' : 'needPassword', msg: msg.password ? 'Mot de passe incorrect.' : 'Cette salle demande un mot de passe.' });
      return enter(ws, member, roomRef, room, name);
    }
    if (msg.type === 'hello') { // ancien client (.exe) : salle par nom, créée si besoin
      const code = normCode(msg.room);
      if (!code) return send(ws, { type: 'error', fatal: true, msg: 'Nom de salle invalide.' });
      let room = rooms.get(code);
      if (!room) { room = newRoom({ code, name: code, isPublic: false, password: clean(msg.password, 64) }); rooms.set(code, room); }
      else if (room.password && room.password !== clean(msg.password, 64)) return send(ws, { type: 'error', fatal: true, msg: 'Mot de passe incorrect.' });
      return enter(ws, member, roomRef, room, name);
    }
    return;
  }

  // Journal de la salle (pour les rapports de bug) : qui envoie quoi, et quand
  if (!['status', 'ping', 'chat', 'react', 'report', 'search', 'listRooms', 'ready', 'discord', 'avatar'].includes(msg.type)) {
    const brief = msg.type === 'seek' ? ` ${Math.round(msg.pos)}ms` : msg.track ? ` ${msg.track.id}` : msg.tracks ? ` ${msg.tracks.length} morceau(x)` : '';
    (r.log ??= []).push(`${new Date().toISOString().slice(11, 23)} ${member.name}: ${msg.type}${brief}`);
    if (r.log.length > 300) r.log.splice(0, r.log.length - 300);
  }
  if (msg.type === 'report') {
    const id = Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
    const cur = r.queue[r.current];
    const text = [
      `Rapport ${id} — ${new Date().toISOString()} — salle ${r.code} « ${r.name} » — envoyé par ${member.name}`,
      `Plugin : ${clean(msg.info, 300)}`,
      `Salle : ${r.playing ? 'lecture' : 'pause'} · morceau ${cur ? cur.id + ' « ' + cur.title + ' »' : 'aucun'} · position ${Math.round(position(r))} ms · réglages ${JSON.stringify(r.settings)}`,
      `Membres : ${[...r.members.values()].map((m) => `${m.name}${m.id === r.hostId ? ' (hôte)' : ''} [${m.status} · ${m.statusMsg || ''}]`).join(' | ')}`,
      `File : ${r.queue.map((q, i) => (i === r.current ? '>' : '') + q.id).join(' ')}`,
      '', '--- Journal de la salle (serveur) ---', ...(r.log || []).slice(-150),
      '', `--- Journal du plugin (${member.name}) ---`, String(msg.log || '').slice(0, 60000),
    ].join('\n');
    reports.set(id, text);
    if (reports.size > 50) reports.delete(reports.keys().next().value);
    return send(ws, { type: 'reportSaved', id });
  }

  const ctrl = canControl(r, member);
  const deny = (what = 'contrôler la lecture') => send(ws, { type: 'error', msg: `Seul l'hôte peut ${what} dans cette salle.` });

  switch (msg.type) {
    case 'ready':
      if (r.waiting && msg.uid === r.waiting.uid && !r.waiting.ready.includes(member.id)) { r.waiting.ready.push(member.id); checkWait(r); pushState(r); }
      return;

    case 'status':
      member.status = clean(msg.status, 16); member.statusMsg = clean(msg.msg, 160); member.follow = !!msg.follow;
      return pushState(r);

    case 'trackInfo': {
      for (const it of r.queue) if (it.id === String(msg.id)) {
        if (!it.title && msg.title) it.title = clean(msg.title, 200);
        if (!it.artist && msg.artist) it.artist = clean(msg.artist, 200);
        if (!it.cover && typeof msg.cover === 'string' && /^https:\/\//.test(msg.cover)) it.cover = msg.cover;
        if (msg.upload) it.upload = true;
        if (Number(msg.duration) > 0 && Math.abs(it.duration - msg.duration) > 1500) it.duration = Number(msg.duration);
      }
      return pushState(r);
    }

    case 'search': {
      if (!tidalApi.enabled) return send(ws, { type: 'searchResults', q: msg.q, error: 'Recherche indisponible : pas de clé API Tidal sur le serveur.' });
      try { send(ws, { type: 'searchResults', q: msg.q, results: await tidalApi.search(clean(msg.q, 120)) }); }
      catch (e) { send(ws, { type: 'searchResults', q: msg.q, error: 'Recherche impossible : ' + e.message }); }
      return;
    }

    case 'add': case 'addNext': case 'playNow': {
      if (msg.type === 'playNow' && !ctrl) return deny();
      if (!canAdd(r, member)) return deny('ajouter des morceaux');
      let type = msg.type;
      if (type === 'addNext' && r.settings.queueMode === 'fair' && !ctrl) type = 'add';
      let tracks;
      try { tracks = await resolveTracks(parseTrackRef(msg.url), msg.track, msg.tracks); }
      catch (e) { return send(ws, { type: 'error', msg: e.message }); }
      if (!tracks.length) return send(ws, { type: 'error', msg: 'Lien Tidal non reconnu. Exemple : https://tidal.com/browse/track/12345678' });
      // Anti-doublons : un morceau déjà dans la suite de la file depuis moins de 20 s n'est pas rajouté
      if (type !== 'playNow') {
        const recent = new Set(r.queue.filter((q) => now() - (q.addedAt || 0) < 20000).map((q) => q.id));
        tracks = tracks.filter((t) => !recent.has(String(t.id)));
        if (!tracks.length) return;
      }
      const by = msg.radio ? { name: 'Radio 📻', id: 'radio' } : member;
      const items = tracks.slice(0, 500).map((t) => makeItem(t, by, type !== 'add'));
      if (r.queue.length + items.length > 2000) return send(ws, { type: 'error', msg: 'La file est pleine.' });
      if (type === 'add') {
        const wasIdle = r.current === -1 || r.ended;
        r.queue.push(...items);
        if (wasIdle) startItem(r, r.queue.length - items.length);
        reorderFair(r);
      } else {
        if (type === 'playNow' && Array.isArray(msg.rest)) {
          // Lancement d'une playlist/album dans Tidal : la suite de la playlist remplace
          // ce qui restait de la playlist précédente (les morceaux ajoutés à la main restent).
          const keep = r.queue.slice(0, r.current + 1);
          const upcoming = r.queue.slice(r.current + 1).filter((q) => !q.ctx);
          r.queue = keep.concat(upcoming);
          const ctx = randomUUID().slice(0, 6);
          const rest = msg.rest.filter((t) => t && idOk(t.id)).slice(0, 100).map((t) => ({ ...makeItem(t, member, true), ctx }));
          for (const it of items) it.ctx = ctx;
          items.push(...rest);
        }
        const at = r.ended ? r.queue.length : r.current + 1;
        r.queue.splice(at, 0, ...items);
        if (type === 'playNow') startItem(r, at, Number(msg.pos) > 0 ? Number(msg.pos) : 0, msg.playing !== false);
        else if (r.current === -1 || r.ended) startItem(r, at);
      }
      if (msg.radio) sysChat(r, `Radio : ${items.length} morceau${items.length > 1 ? 'x' : ''} similaire${items.length > 1 ? 's' : ''} ajouté${items.length > 1 ? 's' : ''}`, 'radio');
      else if (type === 'playNow' && Array.isArray(msg.rest) && msg.rest.length) sysChat(r, `${member.name} a lancé ${msg.source ? '« ' + clean(msg.source, 60) + ' »' : 'une playlist'} (${items.length} morceaux)`, 'add');
      else if (type === 'playNow') sysChat(r, `${member.name} a lancé ${items[0].title || 'un morceau'}`, 'add');
      else sysChat(r, `${member.name} a ajouté ${items.length > 1 ? items.length + ' morceaux' : (items[0].title || 'un morceau')}`, 'add');
      return pushState(r);
    }

    case 'remove': {
      const i = r.queue.findIndex((x) => x.uid === msg.uid); if (i < 0) return;
      // On peut toujours retirer ses propres morceaux à venir
      if (!ctrl && !(r.queue[i].addedById === member.id && i > r.current)) return deny('retirer ce morceau');
      r.queue.splice(i, 1);
      if (i < r.current) r.current--;
      else if (i === r.current && !r.ended) { if (r.current < r.queue.length) startItem(r, r.current, 0, r.playing); else { r.current = r.queue.length - 1; r.playing = false; r.pausedPos = 0; r.ended = r.current >= 0; } }
      return pushState(r);
    }

    case 'move': {
      if (!ctrl) return deny('réorganiser la file');
      const i = r.queue.findIndex((x) => x.uid === msg.uid); if (i < 0) return;
      const to = Math.max(0, Math.min(r.queue.length - 1, Number(msg.to) | 0));
      const cur = r.queue[r.current];
      const [it] = r.queue.splice(i, 1); r.queue.splice(to, 0, it);
      it.pinned = r.settings.queueMode === 'fair';
      r.current = cur ? r.queue.indexOf(cur) : -1;
      return pushState(r);
    }

    case 'clear': {
      if (!ctrl) return deny('vider la file');
      const cur = currentItem(r); r.queue = r.queue.slice(0, r.current + (cur ? 1 : 0)); if (r.ended) r.queue = r.queue.slice(0, r.current + 1);
      return pushState(r);
    }

    case 'shuffle': {
      if (!ctrl) return deny('mélanger la file');
      const head = r.queue.slice(0, r.current + 1), tail = r.queue.slice(r.current + 1);
      for (let i = tail.length - 1; i > 0; i--) { const j = randomInt(i + 1); [tail[i], tail[j]] = [tail[j], tail[i]]; }
      r.queue = head.concat(tail);
      return pushState(r);
    }

    case 'playIndex': {
      if (!ctrl) return deny();
      const i = r.queue.findIndex((x) => x.uid === msg.uid); if (i < 0) return;
      startItem(r, i); return pushState(r);
    }

    case 'play':
      if (!ctrl) return deny();
      if ((r.current < 0 || r.ended) && r.queue.length) startItem(r, r.current < 0 ? 0 : Math.min(r.current + (r.ended ? 1 : 0), r.queue.length - 1));
      else if (r.waiting) releaseWait(r, `${member.name} a lancé la lecture`);
      else if (!r.playing && r.current >= 0) { r.playing = true; r.startedAt = now() - r.pausedPos; }
      return pushState(r);

    case 'pause':
      if (!ctrl) return deny();
      r.waiting = null;
      if (r.playing) { r.pausedPos = position(r); r.playing = false; }
      return pushState(r);

    case 'seek': {
      if (!ctrl) return deny();
      const it = currentItem(r); if (!it) return;
      const pos = Math.max(0, Math.min(Number(msg.pos) || 0, it.duration || Infinity));
      r.pausedPos = pos; r.startedAt = now() - pos;
      return pushState(r);
    }

    case 'next':
      if (!ctrl) return deny();
      next(r); return pushState(r);

    case 'prev':
      if (!ctrl) return deny();
      if (position(r) > 4000 || r.current <= 0) startItem(r, Math.max(r.current, 0), 0, true);
      else startItem(r, r.current - 1);
      return pushState(r);

    case 'voteSkip': {
      if (!currentItem(r)) return;
      r.skipVotes.add(member.id);
      const needed = Math.max(1, Math.ceil(r.members.size / 2));
      if (r.skipVotes.size >= needed) { sysChat(r, 'Vote validé : morceau passé', 'skip'); next(r); }
      return pushState(r);
    }

    case 'vote': {
      const it = r.queue.find((x) => x.uid === msg.uid);
      if (!it || r.queue.indexOf(it) <= r.current) return;
      it.votes = it.votes || [];
      const i = it.votes.indexOf(member.id);
      if (i >= 0) it.votes.splice(i, 1); else it.votes.push(member.id);
      reorder(r);
      return pushState(r);
    }

    case 'avatar': {
      // Photo de profil : envoyée en image (photo importée) ou en lien (Tidal, Discord). Le serveur la garde
      // et la redistribue (GET /avatar/<salle>/<membre>), pour que Tidal n'ait pas à charger d'images externes.
      const reply = (ok, error) => send(ws, { type: 'avatarResult', ok, error });
      const url = String(msg.url || '');
      if (msg.tidalName !== undefined) member.tidalName = String(msg.tidalName || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 32) || null;
      if (!url) { member.avatar = null; pushState(r); return reply(true); }
      loadAvatar(url).then((img) => {
        if (!img) return reply(false, 'Image introuvable ou trop lourde');
        member.avatar = { ...img, ver: Math.random().toString(36).slice(2, 8) };
        pushState(r);
        reply(true);
      });
      return;
    }

    case 'discordConfig': {
      // Un membre active / coupe la publication automatique de la salle sur son webhook
      const webhook = String(msg.webhook || '').trim();
      r.autoHooks ??= new Map();
      for (const [w, v] of r.autoHooks) if (v.by === member.id && (w !== webhook || !msg.auto)) r.autoHooks.delete(w);
      if (msg.auto && discord.WEBHOOK_RE.test(webhook)) {
        const fresh = !r.autoHooks.has(webhook);
        r.autoHooks.set(webhook, { by: member.id });
        if (r.autoHooks.size > 3) r.autoHooks.delete(r.autoHooks.keys().next().value);
        // Activée en cours de morceau : on publie le morceau en cours (sauf s'il l'a déjà été)
        if (fresh) { r.autoPostUid = null; autoPostCheck(r); }
      }
      return;
    }

    case 'discordAccent': {
      // Couleur de la pochette (calculée par le plugin), pour la barre colorée du message
      if (typeof msg.uid === 'string' && /^#?[0-9a-f]{6}$/i.test(String(msg.accent || ''))) {
        r.accents ??= new Map();
        r.accents.set(msg.uid, String(msg.accent));
        if (r.accents.size > 50) r.accents.delete(r.accents.keys().next().value);
      }
      return;
    }

    case 'discord': {
      if (discord.WEBHOOK_RE.test(String(msg.webhook || '')) && !process.env.DISCORD_ALERT_WEBHOOK) budget.lastWebhook = String(msg.webhook);
      // Envoi d'un message Discord par le serveur (nouvelles tentatives, anti-doublon, erreurs remontées au plugin)
      const kind = msg.kind === 'invite' ? 'invite' : 'now';
      const it = r.queue[r.current];
      const key = `${String(msg.webhook || '').slice(-12)}:${kind === 'now' ? it?.uid : 'invite'}`;
      r.discordSent ??= new Map();
      const last = r.discordSent.get(key) || 0;
      const reply = (out) => send(ws, { type: 'discordResult', id: msg.id, kind, ...out });
      if (kind === 'now' && last) return reply({ ok: true, skipped: true }); // déjà publié (même si l'hôte a changé)
      if (kind === 'invite' && now() - last < 15000) return reply({ ok: false, error: 'Invitation déjà envoyée il y a quelques secondes' });
      r.discordSent.set(key, now());
      if (r.discordSent.size > 200) r.discordSent.delete(r.discordSent.keys().next().value);
      discord.sendToDiscord(r, { kind, webhook: msg.webhook, accent: msg.accent }).catch((e) => ({ ok: false, error: String(e?.message || e) })).then((out) => {
        if (!out.ok) r.discordSent.delete(key);
        reply(out);
      });
      return;
    }

    case 'react': {
      if (!REACTIONS.includes(msg.emoji)) return;
      if (now() - (member.lastReact || 0) < 250) return; member.lastReact = now();
      return broadcast(r, { type: 'reaction', emoji: msg.emoji, from: member.name, fromId: member.id, t: now() });
    }

    case 'chat': {
      const text = clean(msg.text, 500); if (!text) return;
      if (now() - (member.lastChat || 0) < 400) return; member.lastChat = now();
      let replyTo;
      if (msg.replyTo && typeof msg.replyTo === 'object') {
        const orig = r.chat.find((c) => c.cid === Number(msg.replyTo.cid));
        if (orig && !orig.system) replyTo = { cid: orig.cid, from: orig.from, text: orig.text.slice(0, 120) };
      }
      return addChat(r, { cid: ++r.chatSeq, from: member.name, fromId: member.id, text, replyTo });
    }

    case 'settings': {
      if (!isHost(r, member)) return deny('changer les réglages');
      const changes = [];
      if (typeof msg.name === 'string' && clean(msg.name, 40) && clean(msg.name, 40) !== r.name) { r.name = clean(msg.name, 40); changes.push(`nom : ${r.name}`); }
      if (typeof msg.isPublic === 'boolean' && msg.isPublic !== r.isPublic) { r.isPublic = msg.isPublic; changes.push(r.isPublic ? 'salle publique' : 'salle privée'); }
      if (typeof msg.password === 'string' && clean(msg.password, 64) !== r.password) { r.password = clean(msg.password, 64); changes.push(r.password ? 'mot de passe changé' : 'mot de passe retiré'); }
      if (msg.control === 'all' || msg.control === 'host') if (msg.control !== r.settings.control) { r.settings.control = msg.control; changes.push(msg.control === 'all' ? 'tout le monde contrôle la lecture' : "seul l'hôte contrôle la lecture"); }
      if (msg.add === 'all' || msg.add === 'host') if (msg.add !== r.settings.add) { r.settings.add = msg.add; changes.push(msg.add === 'all' ? 'tout le monde peut ajouter' : "seul l'hôte peut ajouter"); }
      if (typeof msg.radio === 'boolean' && msg.radio !== r.settings.radio) { r.settings.radio = msg.radio; r.radioSeed = null; changes.push(msg.radio ? 'mode radio activé' : 'mode radio désactivé'); }
      if (msg.queueMode === 'normal' || msg.queueMode === 'fair') if (msg.queueMode !== r.settings.queueMode) {
        r.settings.queueMode = msg.queueMode;
        for (const it of r.queue) it.pinned = false;
        reorderFair(r);
        changes.push(msg.queueMode === 'fair' ? 'file « chacun son tour »' : 'file normale');
      }
      if (changes.length) sysChat(r, `Réglages : ${changes.join(', ')}`, 'settings');
      return pushState(r);
    }

    case 'setAllowAll': // ancien client
      if (!isHost(r, member)) return;
      r.settings.control = msg.value ? 'all' : 'host';
      sysChat(r, msg.value ? 'Tout le monde contrôle la lecture' : "Seul l'hôte contrôle la lecture", 'settings');
      return pushState(r);

    case 'giveHost': {
      if (!isHost(r, member) || !r.members.has(msg.id)) return;
      r.hostId = msg.id; r.radioSeed = null; sysChat(r, `${r.members.get(msg.id).name} est maintenant l'hôte`, 'host');
      return pushState(r);
    }

    case 'kick': {
      if (!isHost(r, member) || msg.id === member.id) return;
      const k = r.members.get(msg.id); if (!k) return;
      send(k.ws, { type: 'error', fatal: true, code: 'kicked', msg: "Tu as été retiré de la salle par l'hôte." });
      k.ws.close(); return;
    }

    case 'leave':
      leave(member, roomRef); roomRef.room = null; return;
  }
}

function leave(member, roomRef) {
  const r = roomRef.room; if (!r) return;
  if (r.members.get(member.id) !== member) return;
  r.members.delete(member.id);
  if (r.hostId === member.id) {
    r.hostId = r.members.keys().next().value || null;
    if (r.hostId) sysChat(r, `${r.members.get(r.hostId).name} est maintenant l'hôte`, 'host');
  }
  if (!r.members.size) r.emptySince = now();
  checkWait(r);
  sysChat(r, `${member.name} est parti`, 'leave');
  pushState(r);
}

// Avance automatique en fin de morceau + nettoyage des salles vides.
setInterval(() => {
  for (const [code, r] of rooms) {
    if (!r.members.size && r.emptySince && now() - r.emptySince > 30 * 60 * 1000) { rooms.delete(code); continue; }
    const it = currentItem(r);
    if (r.playing && it?.duration > 0 && position(r) >= it.duration + 400) { next(r, false); pushState(r); }
    checkWait(r);
  }
}, 250);

// Le serveur distribue aussi le plugin TidaLuna : https://ton-serveur/luna/store.json
const LUNA_FILES = globalThis.__TS_LUNA || loadLunaFiles();
// Polices du « style du titre selon la pochette » (chargées par le plugin, Tidal bloquant les polices externes)
const FONTS = (() => {
  if (globalThis.__TS_FONTS) return Object.fromEntries(Object.entries(globalThis.__TS_FONTS).map(([k, v]) => [k, Buffer.from(v, 'base64')]));
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fonts');
  try { return Object.fromEntries(fs.readdirSync(dir).filter((f) => f.endsWith('.woff2')).map((f) => [f, fs.readFileSync(path.join(dir, f))])); } catch { return {}; }
})();
function loadLunaFiles() {
  const out = {};
  try {
    const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'luna', 'dist');
    for (const f of ['store.json', 'TidalSync.json', 'TidalSync.mjs']) { try { out[f] = fs.readFileSync(path.join(dir, f), 'utf8'); } catch {} }
  } catch {}
  return out;
}
const reports = new Map();
// Photos de profil acceptées : image envoyée par le plugin, ou lien Tidal / Discord
const AVATAR_HOSTS = /^https:\/\/(resources\.tidal\.com|images\.tidal\.com|cdn\.discordapp\.com|media\.discordapp\.net)\//;
const AVATAR_MAX = 300 * 1024;
async function loadAvatar(url) {
  const m = url.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (m) {
    const buf = Buffer.from(m[2], 'base64');
    return buf.length && buf.length <= AVATAR_MAX ? { mime: m[1], buf } : null;
  }
  if (!AVATAR_HOSTS.test(url)) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const mime = (res.headers.get('content-type') || '').split(';')[0];
    if (!res.ok || !/^image\//.test(mime)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length <= AVATAR_MAX * 3 ? { mime, buf } : null;
  } catch { return null; }
}
const CORS = { 'access-control-allow-origin': '*', 'cache-control': 'no-cache' };
const server = http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname.replace(/\/+$/, '');
  if (p.startsWith('/fonts/')) {
    const body = FONTS[p.slice(7)];
    if (!body) { res.writeHead(404, CORS); return res.end('Introuvable'); }
    res.writeHead(200, { ...CORS, 'content-type': 'font/woff2', 'cache-control': 'public, max-age=604800' });
    return res.end(body);
  }
  if (p.startsWith('/luna')) {
    const f = p.slice(6) || 'store.json';
    const body = LUNA_FILES[f];
    if (!body) { res.writeHead(404, CORS); return res.end('Introuvable'); }
    res.writeHead(200, { ...CORS, 'content-type': f.endsWith('.mjs') ? 'text/javascript; charset=utf-8' : 'application/json; charset=utf-8' });
    return res.end(body);
  }
  const av = p.match(/^\/avatar\/([A-Z0-9]{4})\/([\w-]{1,64})$/i);
  if (av) {
    const m = rooms.get(av[1].toUpperCase())?.members.get(av[2]);
    if (!m?.avatar) { res.writeHead(404, CORS); return res.end(); }
    res.writeHead(200, { ...CORS, 'content-type': m.avatar.mime, 'cache-control': 'public, max-age=86400' });
    return res.end(m.avatar.buf);
  }
  const jm = p.match(/^\/join(?:\/([A-Z0-9]{4}))?$/i);
  if (jm || p === '/install') {
    const code = jm?.[1]?.toUpperCase() || '';
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(discord.joinPage(code ? rooms.get(code) : null, code));
  }
  const rep = p.match(/^\/debug\/report\/([A-Z0-9]{6})$/i);
  if (rep) {
    const body = reports.get(rep[1].toUpperCase());
    res.writeHead(body ? 200 : 404, { ...CORS, 'content-type': 'text/plain; charset=utf-8' });
    return res.end(body || 'Rapport introuvable (le serveur a peut-être redémarré).');
  }
  if (p === '/debug/budget/test' && req.method === 'POST') {
    testAlert().then((out) => { res.writeHead(200, { ...CORS, 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(out)); });
    return;
  }
  if (p === '/debug/budget') {
    res.writeHead(200, { ...CORS, 'content-type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ enabled: budget.enabled, usedGB: budget.usedGB, paused: budget.paused, checkedAt: budget.checkedAt ? new Date(budget.checkedAt).toISOString() : null, error: budget.error || null }));
  }
  if (p === '/rooms') {
    res.writeHead(200, { ...CORS, 'content-type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ rooms: publicRooms(), version: VERSION }));
  }
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end(`TidalSync serveur OK — ${rooms.size} salle(s)\nPlugin TidaLuna : ajoute l'adresse de ce serveur suivie de /luna/store.json dans Luna Settings → Plugin Store.\n`);
});
// 512 Ko : de la marge pour les photos de profil et les rapports de bug
const wss = new WebSocketServer({ server, maxPayload: 512 * 1024, perMessageDeflate: { threshold: 256, zlibDeflateOptions: { level: 6 } } }); // messages compressés
wss.on('error', () => {});
wss.on('connection', (ws) => {
  const member = { id: randomUUID().slice(0, 8), name: '?', status: 'connecting', ws };
  const roomRef = { room: null };
  // Une erreur sur UNE connexion (message trop gros, coupure…) ferme cette connexion, jamais le serveur entier
  ws.on('error', (e) => { console.warn('Connexion fermée :', e?.message || e); try { ws.terminate(); } catch {} });
  let alive = true;
  ws.on('pong', () => (alive = true));
  const hb = setInterval(() => { if (!alive) return ws.terminate(); alive = false; ws.ping(); }, 20000);
  ws.on('message', async (data) => {
    let msg; try { msg = JSON.parse(data); } catch { return; }
    if (!msg || typeof msg.type !== 'string') return;
    try { await handle(ws, member, roomRef, msg); } catch (e) { console.error(e); }
  });
  ws.on('close', () => { clearInterval(hb); leave(member, roomRef); });
});
server.on('error', (e) => guard.fatal(e.code === 'EADDRINUSE' ? `Le port ${PORT} est déjà utilisé : le serveur est sans doute déjà lancé.` : (e.stack || String(e))));
// Garde-fou de bande passante (voir lib/budget.js)
const PAUSED_MSG = () => `Le serveur TidalSync est en pause : la bande passante gratuite du mois est presque épuisée (${budget.usedGB?.toFixed(2)} Go). Il repartira tout seul le 1er du mois.`;
onBudgetChange((b, text) => {
  for (const r of rooms.values()) {
    if (text) sysChat(r, text, 'settings');
    if (b.paused) for (const m of r.members.values()) { send(m.ws, { type: 'error', fatal: true, code: 'paused', msg: PAUSED_MSG() }); try { m.ws.close(); } catch {} }
  }
});
startBudget();
server.listen(PORT, () => {
  console.log(`TidalSync serveur en écoute sur le port ${PORT}`);
  console.log('Laisse cette fenêtre ouverte. Adresse pour toi : localhost:' + PORT);
  console.log(tidalApi.enabled ? 'API Tidal : activée (recherche + infos des morceaux)' : 'API Tidal : désactivée (facultatif, voir LISEZMOI)');
});
