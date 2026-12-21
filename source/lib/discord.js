// Messages Discord de TidalSync (format « composants » : bloc coloré, séparateurs, pochette, boutons-liens),
// envoyés par le serveur avec nouvelles tentatives, pour que ce soit fiable.


const WEBHOOK_RE = /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;
const PUBLIC_URL = (process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_URL || 'https://tidalsync.onrender.com').replace(/\/+$/, '');
const T = { ROW: 1, BUTTON: 2, SECTION: 9, TEXT: 10, THUMB: 11, SEP: 14, CONTAINER: 17 };
const COMPONENTS_V2 = 1 << 15;
const DEFAULT_ACCENT = 0x33ffee;

// Échappe ce qui changerait la mise en forme Discord (gras, italique, liens, code…), et un #, - ou > en début de texte
const esc = (s) => String(s ?? '').replace(/([\\*_`~|[\]])/g, '\\$1').replace(/^([#>-])/, '\\$1');
const fmt = (ms) => { const s = Math.round((ms || 0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const isHttps = (u) => typeof u === 'string' && /^https:\/\/[^\s]+$/.test(u);
const accentOf = (hex) => (typeof hex === 'string' && /^#?[0-9a-f]{6}$/i.test(hex) ? parseInt(hex.replace('#', ''), 16) : DEFAULT_ACCENT);
const trackUrl = (it) => (it && !it.upload && /^\d+$/.test(String(it.id)) ? `https://tidal.com/browse/track/${it.id}` : null);
const joinUrl = (code) => `${PUBLIC_URL}/join/${code}`;
const sep = (big) => ({ type: T.SEP, divider: true, spacing: big ? 2 : 1 });
const text = (content) => ({ type: T.TEXT, content: content.slice(0, 3900) });
const linkBtn = (label, url, emoji) => ({ type: T.BUTTON, style: 5, label, url, ...(emoji ? { emoji: { name: emoji } } : {}) });
const footer = (r) => text(`-# TidalSync · code ${r.code} · <t:${Math.floor(Date.now() / 1000)}:t>`);
const members = (r) => [...r.members.values()].map((m) => esc(m.name));

function trackBlock(it, big) {
  const url = trackUrl(it);
  const title = esc(it.title || `Morceau ${it.id}`);
  const lines = [`${big ? '##' : '###'} ${url ? `[${title}](${url})` : title}`];
  if (it.artist) lines.push(esc(it.artist));
  if (it.album) lines.push(`-# ${esc(it.album)}`);
  const body = text(lines.join('\n'));
  return isHttps(it.cover) ? { type: T.SECTION, components: [body], accessory: { type: T.THUMB, media: { url: it.cover } } } : body;
}

// « En écoute » : publié quand un nouveau morceau démarre
function nowPayload(r, accent) {
  const it = r.queue[r.current];
  const next = r.queue[r.current + 1];
  const info = [];
  if (it.addedBy) info.push(`**Ajouté par** : ${esc(it.addedBy)}`);
  if (it.duration) info.push(`**Durée** : ${fmt(it.duration)}`);
  if (next) info.push(`**À suivre** : ${esc(next.title || `Morceau ${next.id}`)}${next.artist ? ` — ${esc(next.artist)}` : ''}`);
  const who = members(r);
  info.push(`**Dans la salle** : ${who.join(', ')} (${who.length})`);
  const buttons = [];
  const url = trackUrl(it);
  if (url) buttons.push(linkBtn('Écouter sur Tidal', url, '🎧'));
  buttons.push(linkBtn('Rejoindre la salle', joinUrl(r.code), '🚪'));
  return {
    username: 'TidalSync',
    flags: COMPONENTS_V2,
    allowed_mentions: { parse: [] },
    components: [{
      type: T.CONTAINER,
      accent_color: accentOf(accent),
      components: [text(`### 🎵 En écoute · ${esc(r.name)}`), sep(), trackBlock(it, true), sep(), text(info.join('\n')), sep(), { type: T.ROW, components: buttons }, footer(r)],
    }],
  };
}

// Invitation : « Viens écouter avec nous »
function invitePayload(r, accent) {
  const it = r.queue[r.current];
  const who = members(r);
  const parts = [
    text('### 🎧 Viens écouter avec nous !'),
    sep(),
    text([`**Salle** : ${esc(r.name)}`, `**Code** : \`${r.code}\`${r.password ? '  🔒 mot de passe à demander' : ''}`, `**Dans la salle** : ${who.join(', ')} (${who.length})`].join('\n')),
  ];
  if (it) parts.push(sep(), text(r.playing ? '**En ce moment**' : '**En pause**'), trackBlock(it, false));
  parts.push(sep(), { type: T.ROW, components: [linkBtn('Rejoindre la salle', joinUrl(r.code), '🚪'), linkBtn('Installer TidalSync', `${PUBLIC_URL}/install`, '⬇️')] }, footer(r));
  return { username: 'TidalSync', flags: COMPONENTS_V2, allowed_mentions: { parse: [] }, components: [{ type: T.CONTAINER, accent_color: accentOf(accent), components: parts }] };
}

// Version « embed classique », si Discord refuse le nouveau format
function classicPayload(r, kind, accent) {
  const it = r.queue[r.current];
  const embed = kind === 'invite'
    ? { title: `🎧 ${r.name}`, description: `Viens écouter avec nous sur **TidalSync** !\n**Code : \`${r.code}\`**\n[Rejoindre la salle](${joinUrl(r.code)})`, color: accentOf(accent) }
    : { author: { name: `${r.name} · code ${r.code}` }, title: it?.title || 'Morceau', url: trackUrl(it) || undefined, description: `${it?.artist || ''}${it?.addedBy ? `\nAjouté par ${it.addedBy}` : ''}\n[Rejoindre la salle](${joinUrl(r.code)})`, color: accentOf(accent) };
  if (isHttps(it?.cover)) embed.thumbnail = { url: it.cover };
  return { username: 'TidalSync', embeds: [embed], allowed_mentions: { parse: [] } };
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

async function postWebhook(webhook, payload, withComponents) {
  // DISCORD_TEST_BASE : uniquement pour les tests locaux (faux Discord)
  const base = process.env.DISCORD_TEST_BASE ? webhook.replace(/^https:\/\/[^/]+/, process.env.DISCORD_TEST_BASE) : webhook;
  const url = `${base}?wait=true${withComponents ? '&with_components=true' : ''}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    let res;
    try {
      res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10000) });
    } catch (e) {
      if (attempt === 4) return { ok: false, status: 0, error: 'Discord ne répond pas' };
      await sleep(1000 * attempt);
      continue;
    }
    if (res.ok) return { ok: true };
    const body = await res.json().catch(() => ({}));
    if (res.status === 429) { await sleep(Math.min(10000, Math.ceil((body.retry_after ?? 1) * 1000) + 250)); continue; }
    if (res.status >= 500) { await sleep(1000 * attempt); continue; }
    if (res.status === 401 || res.status === 404) return { ok: false, status: res.status, error: 'Webhook introuvable : il a peut-être été supprimé dans Discord' };
    return { ok: false, status: res.status, error: body.message || `Erreur Discord ${res.status}` };
  }
  return { ok: false, status: 429, error: 'Discord limite les envois, réessaie dans un moment' };
}

async function sendToDiscord(r, { kind, webhook, accent }) {
  webhook = String(webhook || '').trim();
  if (!WEBHOOK_RE.test(webhook)) return { ok: false, error: 'Lien de webhook invalide' };
  if (kind === 'now' && !r.queue[r.current]) return { ok: false, error: 'Aucun morceau en cours' };
  const payload = kind === 'invite' ? invitePayload(r, accent) : nowPayload(r, accent);
  let out = await postWebhook(webhook, payload, true);
  // Nouveau format refusé (ancien serveur Discord, champ invalide…) : on retombe sur un embed classique
  if (!out.ok && out.status === 400) out = await postWebhook(webhook, classicPayload(r, kind, accent), false);
  return out;
}

// Page « Rejoindre la salle » (bouton des messages Discord)
function joinPage(r, code) {
  const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const it = r?.queue?.[r.current];
  const store = `${PUBLIC_URL}/luna/store.json`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${r ? h(r.name) + ' · ' : ''}TidalSync</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(60% 50% at 30% 0%,#123c3a,transparent 70%),#0b0b10;color:#f4f4f6;font-family:Inter,system-ui,sans-serif}
main{width:min(560px,92vw);padding:28px;border-radius:22px;background:rgba(20,20,26,.85);border:1px solid rgba(255,255,255,.08)}
h1{margin:0 0 4px;font-size:26px}p{color:#b4b4be;line-height:1.5}
.code{display:flex;align-items:center;gap:12px;margin:18px 0;padding:16px 18px;border-radius:16px;background:rgba(51,255,238,.08);border:1px solid rgba(51,255,238,.3)}
.code b{font:800 34px ui-monospace,monospace;letter-spacing:.25em;flex:1}
button{height:42px;padding:0 18px;border-radius:999px;border:0;background:#33ffee;color:#05201e;font-weight:700;cursor:pointer}
.now{display:flex;gap:14px;align-items:center;margin:10px 0 18px}.now img{width:64px;height:64px;border-radius:10px;object-fit:cover}
ol{padding-left:20px;color:#d4d4dc;line-height:1.7}code{background:rgba(255,255,255,.08);padding:2px 6px;border-radius:6px;word-break:break-all}
</style></head><body><main>
<h1>${r ? '🎧 ' + h(r.name) : 'TidalSync'}</h1>
<p>${r ? `${r.members.size} personne${r.members.size > 1 ? 's' : ''} en train d'écouter ensemble sur Tidal.` : code ? "Cette salle n'est plus ouverte, mais tu peux installer TidalSync et en créer une." : 'Écoute Tidal synchronisée avec tes amis.'}</p>
${it ? `<div class="now">${isHttps(it.cover) ? `<img src="${h(it.cover)}" alt="">` : ''}<div><b>${h(it.title || 'Morceau')}</b><br><span style="color:#b4b4be">${h(it.artist || '')}</span></div></div>` : ''}
${code ? `<div class="code"><b id="c">${h(code)}</b><button onclick="navigator.clipboard.writeText('${h(code)}').then(()=>this.textContent='Copié ✓')">Copier le code</button></div>` : ''}
<ol>
<li>Si ce n'est pas déjà fait, installe <b>TidalSync</b> : dans Tidal (avec TidaLuna), Luna Settings → Plugin Store → « Install from URL » → <code>${h(store)}</code></li>
<li>Ouvre TidalSync : <b>Ctrl+Shift+Y</b> ou le menu de ton profil.</li>
${code ? `<li>Tape le code <b>${h(code)}</b> dans « Rejoindre avec un code ».</li>` : '<li>Crée une salle et invite tes amis.</li>'}
</ol></main></body></html>`;
}

export { sendToDiscord, joinPage, WEBHOOK_RE };
