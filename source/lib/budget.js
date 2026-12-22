// Garde-fou de bande passante : Render offre 5 Go par mois, puis facture chaque Go en plus.
// Le serveur demande à Render combien il a consommé depuis le début du mois (API Render, clé dans
// la variable d'environnement RENDER_API_KEY) :
//   - à partir de WARN_GB : prévient (Discord + message dans les salles), une fois par mois ;
//   - à partir de STOP_GB : se met en pause jusqu'au 1er du mois suivant (plus de salles).
// Sans clé, ou si Render ne répond pas, le garde-fou ne bloque jamais rien.
const KEY = process.env.RENDER_API_KEY || '';
const SERVICE = process.env.RENDER_SERVICE_ID || '';
const WARN_GB = Number(process.env.BUDGET_WARN_GB || 4);
const STOP_GB = Number(process.env.BUDGET_STOP_GB || 4.8);
// Mois à partir duquel le garde-fou agit (décembre 2026 est déjà au-delà des 5 Go : carte ajoutée exprès)
const FROM = process.env.BUDGET_FROM || '2027-01';
const active = (d = new Date()) => d.getUTCFullYear() * 100 + d.getUTCMonth() + 1 >= Number(FROM.replace('-', ''));
const EVERY_MS = Number(process.env.BUDGET_EVERY_MS || 15 * 60 * 1000);
const API = process.env.RENDER_API_BASE || 'https://api.render.com'; // autre adresse : tests seulement

export const budget = {
  enabled: !!(KEY && SERVICE),
  usedGB: null, // null = inconnu
  checkedAt: 0,
  paused: false,
  warnedMonth: '',
  error: '',
  lastWebhook: process.env.DISCORD_ALERT_WEBHOOK || '',
};

const monthKey = (d = new Date()) => `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}`;
const monthStart = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));

// Réponse de Render : une ou plusieurs séries { unit?, values: [{ timestamp, value }] }. Unité supposée Mo si absente.
function totalGB(json) {
  const series = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [json];
  let mb = 0;
  for (const s of series) {
    const unit = String(s?.unit ?? 'mb').toLowerCase();
    const k = unit.startsWith('g') ? 1024 : unit.startsWith('k') ? 1 / 1024 : unit === 'b' || unit.startsWith('byte') ? 1 / 1048576 : 1;
    for (const v of s?.values ?? []) mb += (Number(v?.value) || 0) * k;
  }
  return mb / 1024;
}

let onChange = () => {};
export function onBudgetChange(fn) { onChange = fn; }

async function check() {
  if (!budget.enabled) return;
  try {
    const q = new URLSearchParams({ resource: SERVICE, startTime: monthStart().toISOString(), endTime: new Date().toISOString() });
    const res = await fetch(`${API}/v1/metrics/bandwidth?${q}`, { headers: { Authorization: `Bearer ${KEY}`, Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Render a répondu ${res.status}`);
    const json = await res.json();
    budget.usedGB = Math.round(totalGB(json) * 1000) / 1000;
    budget.checkedAt = Date.now();
    budget.error = '';
    const wasPaused = budget.paused;
    budget.paused = active() && budget.usedGB >= STOP_GB;
    console.log(`Bande passante ce mois-ci : ${budget.usedGB} Go (alerte à ${WARN_GB}, pause à ${STOP_GB})`);
    if (active() && budget.usedGB >= WARN_GB && budget.warnedMonth !== monthKey()) {
      budget.warnedMonth = monthKey();
      await alert(budget.paused
        ? `⛔ TidalSync s'est mis en pause : ${budget.usedGB.toFixed(2)} Go utilisés ce mois-ci sur les 5 Go gratuits de Render. Il repartira tout seul le 1er du mois.`
        : `⚠️ TidalSync a utilisé ${budget.usedGB.toFixed(2)} Go de bande passante ce mois-ci, sur les 5 Go gratuits de Render. Pause automatique à ${STOP_GB} Go.`);
    } else if (budget.paused && !wasPaused) {
      await alert(`⛔ TidalSync s'est mis en pause : ${budget.usedGB.toFixed(2)} Go utilisés ce mois-ci. Il repartira tout seul le 1er du mois.`);
    }
    if (wasPaused !== budget.paused) onChange(budget);
  } catch (e) {
    budget.error = String(e?.message || e);
    console.warn('Garde-fou bande passante :', budget.error);
  }
}

async function alert(text) {
  onChange(budget, text);
  if (!budget.lastWebhook) return;
  try {
    await fetch(budget.lastWebhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'TidalSync', content: text, allowed_mentions: { parse: [] } }) });
  } catch {}
}

// Message de test (un seul par démarrage du serveur, pour qu'on ne puisse pas s'en servir pour spammer)
let testSent = false;
export async function testAlert() {
  if (testSent) return { ok: false, error: 'Test déjà envoyé depuis le dernier démarrage' };
  if (!budget.lastWebhook) return { ok: false, error: 'Aucun webhook Discord configuré' };
  testSent = true;
  try {
    const res = await fetch(budget.lastWebhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'TidalSync', content: `✅ TidalSync : test du garde-fou. Bande passante ce mois-ci : ${budget.usedGB ?? '?'} Go sur 5 Go gratuits. Alerte à ${WARN_GB} Go, pause à ${STOP_GB} Go.`, allowed_mentions: { parse: [] } }) });
    return { ok: res.ok, status: res.status };
  } catch (e) {
    return { ok: false, error: String(e?.message || e) };
  }
}

export function startBudget() {
  if (!budget.enabled) { console.log('Garde-fou bande passante : inactif (pas de clé RENDER_API_KEY)'); return; }
  void check();
  setInterval(() => void check(), EVERY_MS).unref?.();
}
