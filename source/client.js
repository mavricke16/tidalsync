// TidalSync — client PC : pilote ton appli Tidal et la garde synchro avec la salle.
// Lance : node client.js   puis l'interface s'ouvre sur http://localhost:4747

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec } from 'node:child_process';
import WebSocket, { WebSocketServer } from 'ws';
import { TidalDriver } from './lib/tidal.js';
import { MockDriver } from './lib/mock.js';
import { installGuard, writableDir } from './lib/guard.js';
const guard = installGuard('TidalSync');
console.log('TidalSync démarre… (laisse cette fenêtre ouverte pendant l\'écoute)');

// En .exe, les réglages vont à côté du programme ; l'interface et les sélecteurs sont embarqués.
const EMBED = globalThis.__TS_EMBED || null;
const DIR = process.pkg ? path.dirname(process.execPath) : path.dirname(fileURLToPath(import.meta.url));
const CONFIG_FILE = path.join(writableDir(DIR), 'config.json');
const DEFAULTS = { serverUrl: 'ws://localhost:8787', name: '', room: '', password: '', cdpPort: 9222, uiPort: 4747, seekLatencyMs: 350, autoOpenBrowser: true };
let config = { ...DEFAULTS, ...(fs.existsSync(CONFIG_FILE) ? JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) : {}) };
const saveConfig = () => fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
if (!fs.existsSync(CONFIG_FILE)) saveConfig();

const MOCK = process.argv.includes('--mock');
const NO_BROWSER = process.argv.includes('--no-browser');
const uiPort = Number(process.argv.find((a) => a.startsWith('--ui-port='))?.split('=')[1] || config.uiPort);

const uiClients = new Set();
const toUI = (msg) => { const s = JSON.stringify(msg); for (const c of uiClients) if (c.readyState === 1) c.send(s); };
const log = (...a) => { const text = a.join(' '); console.log('[TidalSync]', text); toUI({ type: 'log', text }); };

const selFile = path.join(DIR, 'selectors.json');
const selectors = fs.existsSync(selFile) ? JSON.parse(fs.readFileSync(selFile, 'utf8')) : EMBED?.selectors;
const tidal = MOCK ? new MockDriver({ log }) : new TidalDriver({ port: config.cdpPort, selectors, log });

// ---------- Connexion au serveur ----------
const S = { ws: null, joined: null, you: null, room: null, offset: 0, bestRtt: Infinity, follow: false, connStatus: 'off', retry: 0, local: null, tidalStatus: 'connecting', tidalMsg: '' };
const serverNow = () => Date.now() + S.offset;
const sendServer = (msg) => { if (S.ws?.readyState === 1) S.ws.send(JSON.stringify(msg)); };
const setConn = (status, msg) => { S.connStatus = status; toUI({ type: 'conn', status, msg }); };

function connectServer() {
  if (!S.joined) return;
  const j = S.joined;
  setConn('connecting');
  let ws;
  try { ws = new WebSocket(j.serverUrl); } catch (e) { setConn('error', 'Adresse du serveur invalide'); S.joined = null; return; }
  S.ws = ws; S.bestRtt = Infinity;
  ws.on('open', () => { S.retry = 0; ws.send(JSON.stringify({ type: 'hello', room: j.room, name: j.name, password: j.password })); ping(); });
  ws.on('message', (d) => {
    let m; try { m = JSON.parse(d); } catch { return; }
    if (m.type === 'pong') {
      const t1 = Date.now(), rtt = t1 - m.t;
      if (rtt <= S.bestRtt * 1.5 + 5) { S.bestRtt = Math.min(S.bestRtt, rtt); S.offset = m.s - (m.t + t1) / 2; }
      return;
    }
    if (m.type === 'welcome') { S.you = m.you; setConn('online'); }
    if (m.type === 'state') { S.room = m.room; if (!S.bestRtt || S.bestRtt === Infinity) S.offset = m.serverNow - Date.now(); queueMicrotask(tick); }
    if (m.type === 'error' && m.fatal) { S.joined = null; setConn('error', m.msg); ws.close(); }
    toUI({ ...m, you: S.you });
  });
  ws.on('close', () => {
    if (S.ws !== ws) return;
    S.ws = null; S.room = null;
    if (!S.joined) { if (S.connStatus !== 'error') setConn('off'); toUI({ type: 'left' }); return; }
    const delay = Math.min(15000, 1000 * 2 ** S.retry++);
    setConn('reconnecting', `Reconnexion dans ${Math.round(delay / 1000)} s…`);
    setTimeout(connectServer, delay);
  });
  ws.on('error', () => {});
}
function ping() { if (S.ws?.readyState === 1) S.ws.send(JSON.stringify({ type: 'ping', t: Date.now() })); }
setInterval(ping, 4000);

// ---------- Synchronisation ----------
const last = {}; // dernière commande envoyée à Tidal, par action
const ago = (k) => Date.now() - (last[k] || 0);
let ticking = false, lastStatusSent = '', lastLaunchTry = 0;
const reported = new Set();

function canControl() { return S.room && (S.room.hostId === S.you || S.room.allowAll); }
function expectedPos(r) { return r.playing ? serverNow() - r.startedAt : r.pausedPos; }

function reportStatus(status, msg = '') {
  S.tidalStatus = status; S.tidalMsg = msg;
  const key = status + msg + S.follow;
  if (key !== lastStatusSent) { lastStatusSent = key; sendServer({ type: 'status', status, msg, follow: S.follow }); }
}

// Envoie une commande à Tidal. Si la même commande a déjà été tentée il y a peu sans effet,
// on bascule sur l'autre méthode de pilotage avant de réessayer.
async function command(action, fn, cooldown) {
  if (ago(action) < cooldown) return;
  if (ago(action) < cooldown + 6000) tidal.failed(action === 'play' ? 'play' : action);
  last[action] = Date.now();
  try { await fn(); } catch (e) { log(`Commande ${action} impossible : ${e.message}`); }
}

async function tick() {
  if (ticking) return; ticking = true;
  try {
    let local;
    try { local = await tidal.state(); }
    catch (e) {
      S.local = null; reportStatus('noTidal', e.message);
      toUI({ type: 'local', local: null, tidalStatus: 'noTidal', msg: e.message });
      if (Date.now() - lastLaunchTry > 15000) { lastLaunchTry = Date.now(); tidal.launch().catch((err) => log(err.message)); }
      return;
    }
    S.local = local;
    const r = S.room;
    const item = r && !r.ended ? r.queue[r.current] : null;
    let status = 'synced', msg = '';

    // Infos du morceau lues dans Tidal → serveur (titre, durée, pochette)
    if (item && local.trackId === item.id && (local.title || local.duration) && !reported.has(item.id + ':' + !!local.duration)) {
      reported.add(item.id + ':' + !!local.duration);
      sendServer({ type: 'trackInfo', id: item.id, title: local.title, artist: local.artist, cover: local.cover, duration: local.duration });
    }

    if (r && S.follow && canControl()) {
      // Mode DJ : c'est mon appli Tidal qui pilote la salle.
      msg = 'Ton Tidal pilote la salle';
      if (local.trackId && local.trackId !== item?.id) {
        if (ago('fTrack') > 3000) {
          last.fTrack = Date.now();
          const nextItem = r.queue[r.current + 1];
          if (nextItem && nextItem.id === local.trackId) sendServer({ type: 'next' });
          else sendServer({ type: 'playNow', track: { id: local.trackId, title: local.title, artist: local.artist, cover: local.cover, duration: local.duration }, pos: local.position || 0, playing: local.playing });
        }
      } else if (item) {
        if (local.playing !== r.playing && ago('fPlay') > 1200) { last.fPlay = Date.now(); if (!local.playing) sendServer({ type: 'seek', pos: local.position }); sendServer({ type: local.playing ? 'play' : 'pause' }); }
        else if (local.position != null && Math.abs(local.position - expectedPos(r)) > (local.via === 'redux' ? 1500 : 3000) && ago('fSeek') > 2000) { last.fSeek = Date.now(); sendServer({ type: 'seek', pos: local.position }); }
      }
    } else if (r) {
      if (!item) {
        if (local.playing && ago('idlePause') > 5000 && (r.ended || r.queue.length)) { last.idlePause = Date.now(); await tidal.pause().catch(() => {}); }
        status = 'synced'; msg = r.queue.length ? 'File terminée' : 'File vide';
      } else if (local.trackId !== item.id) {
        status = 'syncing'; msg = 'Changement de morceau…';
        await command('play', async () => { const how = await tidal.playTrack(item.id); if (!how) throw new Error("impossible de lancer le morceau dans Tidal"); }, 5000);
      } else if (r.playing !== local.playing && !(r.playing && (item.duration || local.duration) && expectedPos(r) > (item.duration || local.duration) - 1500)) {
        status = 'syncing'; msg = r.playing ? 'Reprise…' : 'Pause…';
        if (r.playing) await command('resume', () => tidal.resume(), 1500);
        else await command('pause', () => tidal.pause(), 1500);
      } else if (local.position != null) {
        const exp = expectedPos(r);
        const drift = local.position - exp;
        const thr = local.via === 'redux' ? 900 : 2500;
        const dur = item.duration || local.duration || 0;
        if (Math.abs(drift) > thr && (!dur || exp < dur - 2500)) {
          status = 'syncing'; msg = `Recalage (${(drift / 1000).toFixed(1)} s)`;
          await command('seek', () => tidal.seek(exp + (r.playing ? config.seekLatencyMs : 0), dur), 2500);
        } else msg = `Écart ${(drift / 1000).toFixed(1)} s`;
      }
    } else status = 'idle';

    reportStatus(status, msg);
    toUI({ type: 'local', local, tidalStatus: status, msg, via: local.via, follow: S.follow });
  } finally { ticking = false; }
}
setInterval(tick, 700);

// ---------- Interface locale ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  if (EMBED) {
    if (p !== '/' && p !== '/index.html') { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': MIME['.html'] }); return res.end(EMBED.html);
  }
  const file = path.join(DIR, 'public', p === '/' ? 'index.html' : path.normalize(p).replace(/^([/\\])+/, ''));
  if (!file.startsWith(path.join(DIR, 'public')) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
const uiWss = new WebSocketServer({ server, path: '/ws' });
uiWss.on('error', () => {}); // l'erreur est gérée sur server
uiWss.on('connection', (c, req) => {
  if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.origin || '')) return c.close();
  uiClients.add(c);
  c.on('close', () => uiClients.delete(c));
  c.send(JSON.stringify({ type: 'config', config: { serverUrl: config.serverUrl, name: config.name, room: config.room, password: config.password }, joined: !!S.joined, mock: MOCK }));
  if (S.joined) { c.send(JSON.stringify({ type: 'conn', status: S.connStatus })); if (S.room) c.send(JSON.stringify({ type: 'state', room: S.room, you: S.you, serverNow: serverNow() })); }
  c.on('message', async (d) => {
    let m; try { m = JSON.parse(d); } catch { return; }
    switch (m.type) {
      case 'join': {
        let url = String(m.serverUrl || '').trim();
        if (!/^wss?:\/\//.test(url)) url = (/^(localhost|127\.|192\.168\.|10\.)/.test(url) ? 'ws://' : 'wss://') + url;
        Object.assign(config, { serverUrl: url, name: m.name, room: m.room, password: m.password }); saveConfig();
        S.joined = { serverUrl: url, name: m.name, room: m.room, password: m.password };
        S.ws?.close(); connectServer(); break;
      }
      case 'leave': S.joined = null; S.room = null; S.follow = false; S.ws?.close(); setConn('off'); toUI({ type: 'left' }); break;
      case 'setFollow': S.follow = !!m.value; lastStatusSent = ''; break;
      case 'addCurrent':
        if (S.local?.trackId) sendServer({ type: m.next ? 'addNext' : 'add', track: { id: S.local.trackId, title: S.local.title, artist: S.local.artist, cover: S.local.cover, duration: S.local.duration } });
        else toUI({ type: 'error', msg: "Aucun morceau détecté dans ton appli Tidal." });
        break;
      case 'diagnose':
        try { toUI({ type: 'diag', data: { ...(await tidal.diagnose()), modes: tidal.mode, offsetMs: Math.round(S.offset), rttMs: S.bestRtt } }); }
        catch (e) { toUI({ type: 'diag', data: { error: e.message } }); }
        break;
      case 'relaunchTidal': lastLaunchTry = Date.now(); tidal.launch().then(() => log('Tidal prêt')).catch((e) => log(e.message)); break;
      default: sendServer(m);
    }
  });
});
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.log(`TidalSync semble déjà ouvert (port ${uiPort} occupé). J'ouvre l'interface existante.`);
    const url = `http://localhost:${uiPort}`;
    exec(process.platform === 'win32' ? `start "" ${url}` : `xdg-open ${url}`, () => {});
    guard.fatal(`Le port ${uiPort} est déjà utilisé : TidalSync est sans doute déjà lancé (regarde dans la barre des tâches).\nSinon, change "uiPort" dans ${CONFIG_FILE}.`);
  } else guard.fatal(e.stack || String(e));
});
server.listen(uiPort, '127.0.0.1', () => {
  const url = `http://localhost:${uiPort}`;
  log(`Interface : ${url}${MOCK ? '  (mode test, faux Tidal)' : ''}`);
  if (config.autoOpenBrowser && !NO_BROWSER) exec(process.platform === 'win32' ? `start "" ${url}` : process.platform === 'darwin' ? `open ${url}` : `xdg-open ${url}`, () => {});
  if (!MOCK) tidal.ensure().catch((e) => log(e.message));
});
