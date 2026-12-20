// Pilote de l'appli Tidal pour PC, via le port de débogage de son moteur (Chrome DevTools Protocol).
// Deux méthodes : le "store" interne de l'appli (précis à la milliseconde), puis des clics sur
// l'interface en secours. Le pilote bascule tout seul sur celle qui marche.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execSync } from 'node:child_process';
import WebSocket from 'ws';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function httpJson(url, timeout = 1500) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => { let d = ''; res.on('data', (c) => (d += c)); res.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } }); });
    req.on('error', reject); req.setTimeout(timeout, () => req.destroy(new Error('timeout')));
  });
}

// ---- Script injecté dans la page de l'appli Tidal ----
function pageHelper(SEL) {
  if (window.__ts && window.__ts.v === 3) return 'present';
  const q = (list, root = document) => { for (const s of list || []) { try { const e = root.querySelector(s); if (e) return e; } catch {} } return null; };
  const parseTime = (t) => { if (!t) return null; const p = t.trim().split(':').map(Number); return p.length && !p.some(isNaN) ? p.reduce((a, b) => a * 60 + b, 0) * 1000 : null; };
  let store = null;
  function findStore() {
    if (store) return store;
    const roots = [document.getElementById('wimp'), document.getElementById('root'), ...document.querySelectorAll('body > div')];
    for (const el of roots) {
      if (!el) continue;
      const key = Object.keys(el).find((k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$'));
      if (!key) continue;
      const stack = [el[key]]; let n = 0;
      while (stack.length && n++ < 50000) {
        const f = stack.pop(); if (!f) continue;
        const s = f.memoizedProps?.store || f.pendingProps?.store || f.memoizedProps?.value?.store;
        if (s && typeof s.dispatch === 'function' && typeof s.getState === 'function' && s.getState()?.playbackControls) { store = s; return s; }
        if (f.child) stack.push(f.child); if (f.sibling) stack.push(f.sibling);
      }
    }
    return null;
  }
  const footer = () => q(SEL.footer) || document;
  const rect = (e) => { if (!e) return null; e.scrollIntoView?.({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left, w: r.width } : null; };
  const ts = {
    v: 3,
    hasStore: () => !!findStore(),
    state() {
      const out = { via: 'dom' };
      const s = findStore();
      if (s) {
        try {
          const st = s.getState(), pc = st.playbackControls;
          out.via = 'redux';
          out.playing = pc.playbackState === 'PLAYING';
          const mp = pc.mediaProduct;
          if (mp?.productId != null) out.trackId = String(mp.productId);
          if (typeof pc.latestCurrentTime === 'number') {
            let pos = pc.latestCurrentTime * 1000;
            if (out.playing && pc.latestCurrentTimeSyncTimestamp) pos += Math.max(0, Date.now() - pc.latestCurrentTimeSyncTimestamp);
            out.position = pos;
          }
          const mi = st.content?.mediaItems;
          const item = (mi?.get ? mi.get(out.trackId) : mi?.[out.trackId])?.item;
          if (item) {
            out.title = item.title + (item.version ? ` (${item.version})` : '');
            out.artist = (item.artists || []).map((a) => a.name).join(', ') || item.artist?.name;
            if (item.duration) out.duration = item.duration * 1000;
            if (item.album?.cover) out.cover = `https://resources.tidal.com/images/${item.album.cover.replace(/-/g, '/')}/320x320.jpg`;
          }
        } catch (e) { out.reduxError = String(e); out.via = 'dom'; }
      }
      const f = footer();
      if (out.playing === undefined) out.playing = !!q(SEL.pauseButton, f);
      if (out.trackId == null) { for (const a of f.querySelectorAll('a[href*="/track/"]')) { const m = a.getAttribute('href').match(/track\/(\d+)/); if (m) { out.trackId = m[1]; break; } } }
      if (out.position == null) { const p = parseTime(q(SEL.currentTime, f)?.textContent); if (p != null) out.position = p; }
      if (!out.duration) { const d = parseTime(q(SEL.duration, f)?.textContent); if (d) out.duration = d; }
      if (!out.title) out.title = q(SEL.footerTitle, f)?.textContent?.trim();
      if (!out.artist) out.artist = q(SEL.footerArtist, f)?.textContent?.trim();
      if (!out.cover) { const i = q(SEL.footerCover, f); if (i?.src?.startsWith('https://')) out.cover = i.src; }
      return out;
    },
    redux(action) { const s = findStore(); if (!s) return false; s.dispatch(action); return true; },
    click(list) { const b = q(list, footer()) || q(list); if (b) { b.click(); return true; } return false; },
    progressRect() { const e = q(SEL.progressBar, footer()); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { left: r.left, w: r.width, y: r.top + r.height / 2 } : null; },
    navigate(p) { const a = document.querySelector(`a[href="${p}"]`); if (a) { a.click(); return 'link'; } history.pushState({}, '', p); dispatchEvent(new PopStateEvent('popstate')); return 'push'; },
    heroPlay() {
      const main = document.querySelector('main') || document;
      const b = q(SEL.heroPlay, main);
      if (b) { b.click(); return true; }
      const cands = [...main.querySelectorAll('button[aria-label="Play"],button[aria-label="Lecture"]')].filter((x) => x.getBoundingClientRect().width >= 30);
      if (cands[0]) { cands[0].click(); return true; }
      return false;
    },
    trackRow(id) {
      const row = document.querySelector(`[data-track-id="${id}"]`) || document.querySelector(`a[href$="/track/${id}"]`)?.closest('[data-test="tracklist-row"],[role="row"],div[class*="row"]');
      return rect(row);
    },
    diagnose() {
      const f = footer();
      const has = (k) => !!(q(SEL[k], f) || q(SEL[k]));
      let reduxKeys = null;
      try { reduxKeys = findStore() ? Object.keys(findStore().getState()).slice(0, 40) : null; } catch {}
      return { url: location.href, store: !!findStore(), reduxKeys, selectors: Object.fromEntries(Object.keys(SEL).filter((k) => k[0] !== '_').map((k) => [k, has(k)])), state: ts.state() };
    },
  };
  window.__ts = ts;
  return 'injected';
}

export class TidalDriver {
  constructor({ port = 9222, selectors, selectorsFile, log = console.log } = {}) {
    this.port = port; this.log = log;
    this.sel = selectors || JSON.parse(fs.readFileSync(selectorsFile, 'utf8'));
    this.ws = null; this.msgId = 0; this.pending = new Map();
    this.mode = { play: 'redux', pause: 'redux', resume: 'redux', seek: 'redux' };
    this.connecting = null;
  }

  get connected() { return this.ws?.readyState === 1; }

  async cdpAvailable() {
    try { const v = await httpJson(`http://127.0.0.1:${this.port}/json/version`); return !!v.webSocketDebuggerUrl || !!v.Browser; } catch { return false; }
  }

  findTidalExe() {
    const local = process.env.LOCALAPPDATA; if (!local) return null;
    const dir = path.join(local, 'TIDAL');
    if (!fs.existsSync(dir)) return null;
    const apps = fs.readdirSync(dir).filter((d) => /^app-[\d.]+$/.test(d)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const latest = apps.length ? path.join(dir, apps.at(-1), 'TIDAL.exe') : null;
    return { dir, update: path.join(dir, 'Update.exe'), latest: latest && fs.existsSync(latest) ? latest : null };
  }

  // Lance (ou relance) Tidal avec le port de débogage ouvert.
  async launch() {
    if (await this.cdpAvailable()) return true;
    if (process.platform !== 'win32') { this.log('Lance Tidal toi-même avec --remote-debugging-port=' + this.port); return false; }
    const exe = this.findTidalExe();
    if (!exe) throw new Error("Appli Tidal introuvable dans %LOCALAPPDATA%\\TIDAL. Installe la version PC depuis tidal.com/download (pas celle du Microsoft Store).");
    try { execSync('tasklist /FI "IMAGENAME eq TIDAL.exe" | find /I "TIDAL.exe"', { stdio: 'ignore' }); this.log('Tidal tourne déjà : je le redémarre avec la synchro activée…'); execSync('taskkill /IM TIDAL.exe /F', { stdio: 'ignore' }); await sleep(2000); } catch {}
    const flags = [`--remote-debugging-port=${this.port}`, '--remote-allow-origins=*'];
    if (exe.latest) spawn(exe.latest, flags, { detached: true, stdio: 'ignore' }).unref();
    else spawn(exe.update, ['--processStart', 'TIDAL.exe', '--process-start-args', flags.join(' ')], { detached: true, stdio: 'ignore' }).unref();
    for (let i = 0; i < 60; i++) { await sleep(500); if (await this.cdpAvailable()) return true; }
    throw new Error("Tidal s'est lancé mais n'accepte pas la synchro (port de débogage fermé).");
  }

  async connect() {
    if (this.connected) return;
    if (this.connecting) return this.connecting;
    this.connecting = (async () => {
      const targets = await httpJson(`http://127.0.0.1:${this.port}/json`);
      const page = targets.find((t) => t.type === 'page' && /tidal\.com/.test(t.url)) || targets.find((t) => t.type === 'page' && !/devtools/.test(t.url));
      if (!page) throw new Error("Fenêtre principale de Tidal introuvable (es-tu connecté dans l'appli ?)");
      await new Promise((resolve, reject) => {
        const ws = new WebSocket(page.webSocketDebuggerUrl, { perMessageDeflate: false });
        ws.once('open', () => { this.ws = ws; resolve(); });
        ws.once('error', reject);
        ws.on('message', (d) => { const m = JSON.parse(d); const p = this.pending.get(m.id); if (p) { this.pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } });
        ws.on('close', () => { this.ws = null; for (const p of this.pending.values()) p.reject(new Error('Tidal déconnecté')); this.pending.clear(); });
      });
      await this.inject();
      const hasStore = await this.evalPage('window.__ts.hasStore()');
      if (!hasStore) this.mode = { play: 'dom', pause: 'dom', resume: 'dom', seek: 'dom' };
      this.log(`Connecté à Tidal (${hasStore ? 'pilotage interne précis' : 'pilotage par interface'})`);
    })().finally(() => (this.connecting = null));
    return this.connecting;
  }

  send(method, params = {}) {
    if (!this.connected) return Promise.reject(new Error('Tidal non connecté'));
    const id = ++this.msgId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => { if (this.pending.delete(id)) reject(new Error('Tidal ne répond pas')); }, 5000);
    });
  }

  async evalPage(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      const txt = r.exceptionDetails.exception?.description || r.exceptionDetails.text;
      if (/__ts/.test(txt)) { await this.inject(); return this.evalPage(expr); }
      throw new Error(txt);
    }
    return r.result?.value;
  }

  inject() { return this.evalPage(`(${pageHelper.toString()})(${JSON.stringify(this.sel)})`); }

  async ensure() {
    if (!this.connected) { if (!(await this.cdpAvailable())) await this.launch(); await this.connect(); }
  }

  async state() { await this.ensure(); return this.evalPage('window.__ts && window.__ts.state ? window.__ts.state() : (()=>{throw new Error("__ts")})()'); }
  diagnose() { return this.evalPage('window.__ts.diagnose()'); }

  // Si une méthode n'a pas eu d'effet, le client appelle failed() et on essaie l'autre.
  failed(action) { this.mode[action] = this.mode[action] === 'redux' ? 'dom' : 'redux'; }

  async mouse(type, x, y, clickCount = 1) {
    await this.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount });
  }
  async clickAt(x, y, count = 1) {
    await this.mouse('mouseMoved', x, y);
    for (let c = 1; c <= count; c++) { await this.mouse('mousePressed', x, y, c); await this.mouse('mouseReleased', x, y, c); }
  }

  async playTrack(id) {
    await this.ensure();
    if (this.mode.play === 'redux') {
      const ok = await this.evalPage(`window.__ts.redux({type:'playQueue/ADD_NOW',payload:{context:{type:'UNKNOWN'},mediaItemIds:[${Number(id)}],fromIndex:0}})`);
      if (ok) return 'redux';
    }
    await this.evalPage(`window.__ts.navigate('/track/${Number(id)}')`);
    for (let i = 0; i < 12; i++) {
      await sleep(500);
      const row = await this.evalPage(`window.__ts.trackRow('${Number(id)}')`);
      if (row) { await this.clickAt(row.x, row.y, 2); return 'dom-row'; }
      if (i >= 5 && (await this.evalPage('window.__ts.heroPlay()'))) return 'dom-hero';
    }
    return false;
  }

  async pause() {
    await this.ensure();
    if (this.mode.pause === 'redux' && (await this.evalPage(`window.__ts.redux({type:'playbackControls/PAUSE'})`))) return 'redux';
    return this.evalPage(`window.__ts.click(${JSON.stringify(this.sel.pauseButton)})`);
  }

  async resume() {
    await this.ensure();
    if (this.mode.resume === 'redux' && (await this.evalPage(`window.__ts.redux({type:'playbackControls/PLAY'})`))) return 'redux';
    return this.evalPage(`window.__ts.click(${JSON.stringify(this.sel.playButton)})`);
  }

  async seek(ms, duration) {
    await this.ensure();
    if (this.mode.seek === 'redux' && (await this.evalPage(`window.__ts.redux({type:'playbackControls/SEEK',payload:${Math.max(0, ms) / 1000}})`))) return 'redux';
    const r = await this.evalPage('window.__ts.progressRect()');
    if (!r || !duration) return false;
    const ratio = Math.max(0, Math.min(0.995, ms / duration));
    await this.clickAt(r.left + r.w * ratio, r.y);
    return 'dom';
  }
}
