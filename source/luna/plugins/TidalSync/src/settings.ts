import { ReactiveStore } from "@luna/core";

export const DEFAULT_SERVER = "tidalsync.onrender.com";

const DEFAULTS = {
	serverUrl: DEFAULT_SERVER,
	name: "",
	room: "",
	password: "",
	lastCode: "",
	lastPassword: "",
	recent: [] as { code: string; name: string }[],
	autoJoin: true,
	seekLatencyMs: 250,
	showFloatingButton: true,
	autoFollow: true,
	discordWebhook: "",
	discordAutoPost: false,
	uiScale: 100,
	coverTitleStyle: true,
	avatarSource: "tidal" as string,
	avatarPhoto: "",
	avatarDiscord: "",
	lastSnapshot: null as any,
};

export const settings = await ReactiveStore.getPluginStorage("TidalSync", { ...DEFAULTS, recent: [] as { code: string; name: string }[] });
if (!settings.serverUrl) settings.serverUrl = DEFAULT_SERVER;

// ---- Sauvegarde de secours des réglages ----
// Les réglages sont rangés par Luna ; en plus, on en garde une copie dans le stockage local de Tidal.
// Si, après une mise à jour du plugin, un réglage est revenu à sa valeur par défaut, on remet celle de la personne.
const BACKUP_KEY = "TidalSync.settings.backup.v1";
const KEPT = ["serverUrl", "name", "lastCode", "lastPassword", "recent", "autoJoin", "seekLatencyMs", "showFloatingButton", "autoFollow", "discordWebhook", "discordAutoPost", "uiScale", "coverTitleStyle", "avatarSource", "avatarPhoto", "avatarDiscord"] as const;
type KeptKey = (typeof KEPT)[number];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const snapshot = () => JSON.stringify(Object.fromEntries(KEPT.map((k) => [k, (settings as any)[k]])));

try {
	const raw = localStorage.getItem(BACKUP_KEY);
	if (raw) {
		const backup = JSON.parse(raw) as Partial<Record<KeptKey, unknown>>;
		for (const k of KEPT) {
			if (!(k in backup)) continue;
			const cur = (settings as any)[k];
			// Seulement si Luna a remis la valeur par défaut et que la personne avait choisi autre chose
			if (same(cur, (DEFAULTS as any)[k]) && !same(backup[k], (DEFAULTS as any)[k])) (settings as any)[k] = backup[k];
		}
	}
} catch {}

let lastSaved = "";
const saveBackup = () => {
	try {
		const s = snapshot();
		if (s !== lastSaved) {
			localStorage.setItem(BACKUP_KEY, s);
			lastSaved = s;
		}
	} catch {}
};
saveBackup();
const backupTimer = setInterval(saveBackup, 1500);
window.addEventListener("beforeunload", saveBackup);
export const stopSettingsBackup = () => {
	saveBackup();
	clearInterval(backupTimer);
	window.removeEventListener("beforeunload", saveBackup);
};

// Taille de l'interface choisie par la personne (en %), appliquée par-dessus l'échelle automatique
export const UI_SCALE_EVENT = "tidalsync:uiscale";
export function setUiScale(v: number) {
	settings.uiScale = Math.max(60, Math.min(160, Math.round(v / 5) * 5));
	window.dispatchEvent(new Event(UI_SCALE_EVENT));
}

export const TITLE_STYLE_EVENT = "tidalsync:titlestyle";
export function setCoverTitleStyle(on: boolean) {
	settings.coverTitleStyle = on;
	window.dispatchEvent(new Event(TITLE_STYLE_EVENT));
}
