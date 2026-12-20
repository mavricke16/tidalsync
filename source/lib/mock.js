// Faux Tidal pour tester sans l'appli (node client.js --mock).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export class MockDriver {
  constructor({ log }) {
    this.log = log; this.mode = { play: 'redux', pause: 'redux', resume: 'redux', seek: 'redux' };
    this.trackId = null; this.playing = false; this.base = 0; this.at = Date.now();
    this.rate = 1 + (Math.random() - 0.5) * 0.01; // dérive d'horloge volontaire
    this.brokenPauseRedux = process.env.MOCK_BROKEN_PAUSE === '1';
  }
  pos() { return this.playing ? this.base + (Date.now() - this.at) * this.rate : this.base; }
  setPos(p) { this.base = p; this.at = Date.now(); }
  async ensure() {}
  async launch() { return true; }
  failed(a) { this.mode[a] = this.mode[a] === 'redux' ? 'dom' : 'redux'; this.log(`(mock) ${a} → ${this.mode[a]}`); }
  async state() {
    const dur = this.trackId ? 30000 + (Number(this.trackId) % 7) * 5000 : 0;
    if (this.playing && this.pos() >= dur && dur) { this.playing = false; this.setPos(dur); }
    return { via: 'redux', trackId: this.trackId, playing: this.playing, position: this.pos(), duration: dur, title: this.trackId ? 'Titre ' + this.trackId : undefined, artist: 'Artiste test' };
  }
  async diagnose() { return { mock: true, state: await this.state() }; }
  async playTrack(id) { await sleep(300); this.trackId = String(id); this.playing = true; this.setPos(0); return 'mock'; }
  async pause() { if (this.brokenPauseRedux && this.mode.pause === 'redux') return 'redux'; const p = this.pos(); this.playing = false; this.setPos(p); return 'mock'; }
  async resume() { const p = this.pos(); this.playing = true; this.setPos(p); return 'mock'; }
  async seek(ms) { await sleep(150); this.setPos(ms); return 'mock'; }
}
