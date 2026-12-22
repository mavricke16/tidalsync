import { redux, safeInterval, safeTimeout } from "@luna/lib";

import { trace, unloads } from "./index.safe";
import { DEFAULT_SERVER, settings } from "./settings";
import { onDiscordResult } from "./discord";
let discordSig = "";
import { onAvatarResult, sendMyAvatar } from "./avatar";
import { domNotify, pageOpen } from "./notify";
import { colorFor, currentItem, mentionsMe, serverNow, state, toast, update, updateLobby } from "./store";
import { trackRadio } from "./tidalActions";
import { getJournal, kick, readLocal } from "./sync";
let lastPlaySig = "";
let avatarSentFor = "";
let avatarSentAt = 0;

// Connexion au serveur TidalSync (wss://, ou ws://localhost pour tester sur le même PC).
// La page Tidal est en https : Chromium y interdit ws:// vers une autre machine.

type Action = { type: "create"; roomName: string; isPublic: boolean; password: string } | { type: "join"; code: string; password: string };

let target: null | { url: string; name: string; action: Action } = null;
let ws: WebSocket | null = null;
let retry = 0;
let gen = 0;
let bestRtt = Infinity;
let reactionId = 0;
let welcomeAt = 0;
// Copie de la salle, pour la rétablir si le serveur a redémarré entre-temps
// (gardée aussi entre deux lancements de Tidal, pour retrouver la salle après une mise à jour)
let snapshot: any = settings.lastSnapshot ?? null;
let lastSaved = 0;
function takeSnapshot() {
	const r = state.room;
	if (!r) return;
	snapshot = { code: r.code, name: r.name, isPublic: r.isPublic, settings: r.settings, queue: r.queue.slice(-300), current: r.current - Math.max(0, r.queue.length - 300), ended: r.ended, playing: r.playing, startedAt: r.startedAt, pausedPos: r.pausedPos, history: r.history.slice(-20), savedAt: Date.now() };
	if (Date.now() - lastSaved > 5000) {
		lastSaved = Date.now();
		settings.lastSnapshot = snapshot;
	}
}
function snapshotFor(code: string) {
	if (!snapshot || snapshot.code !== code) return undefined;
	let pos = snapshot.playing ? serverNow() - snapshot.startedAt : snapshot.pausedPos;
	let playing = snapshot.playing;
	const cur = snapshot.queue?.[snapshot.current];
	// Copie trop ancienne ou morceau déjà fini : on reprend ce morceau au début, en pause
	if (Date.now() - (snapshot.savedAt ?? 0) > 6 * 3600e3 || (cur?.duration && pos > cur.duration - 1000)) {
		pos = 0;
		playing = false;
	}
	return { ...snapshot, playing, pos: Math.max(0, pos) };
}

export const normalizeUrl = (raw: string) => {
	let url = (raw || DEFAULT_SERVER).trim().replace(/\/+$/, "");
	if (!/^wss?:\/\//i.test(url)) {
		url = url.replace(/^https?:\/\//i, "");
		url = (/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(url) ? "ws://" : "wss://") + url;
	}
	return url;
};
const httpUrl = (wsUrl: string) => wsUrl.replace(/^ws/i, "http");
const isLocal = (url: string) => /^ws:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(url);

export const isJoined = () => !!target;

// Pseudo par défaut : celui du compte Tidal
export function tidalProfileName(): string {
	try {
		const meta: any = (redux.store.getState() as any).user?.meta;
		return (meta?.profileName || meta?.firstName || "").slice(0, 24);
	} catch {
		return "";
	}
}

const MAX_MSG = 400 * 1024; // le serveur accepte 512 Ko par message
export function send(msg: object) {
	if (ws?.readyState !== 1) return;
	const m: any = msg;
	// Gros ajouts (playlists de centaines de morceaux) : envoyés par paquets de 100
	if ((m.type === "add" || m.type === "addNext") && Array.isArray(m.tracks) && m.tracks.length > 100) {
		const chunks: any[][] = [];
		for (let i = 0; i < m.tracks.length; i += 100) chunks.push(m.tracks.slice(i, i + 100));
		// « Lire ensuite » insère chaque paquet juste après le morceau en cours : on les envoie à l'envers pour garder l'ordre
		if (m.type === "addNext") chunks.reverse();
		for (const tracks of chunks) send({ ...m, tracks });
		return;
	}
	if (m.type === "playNow" && Array.isArray(m.rest) && m.rest.length > 100) m.rest = m.rest.slice(0, 100);
	const text = JSON.stringify(m);
	if (text.length > MAX_MSG) {
		console.warn("[TidalSync] message trop gros, pas envoyé :", m.type, text.length);
		return;
	}
	ws.send(text);
}

// Liste des salles publiques (sans se connecter)
export async function refreshRooms() {
	updateLobby({ loading: true });
	try {
		const res = await fetch(httpUrl(normalizeUrl(settings.serverUrl)) + "/rooms", { cache: "no-store" });
		const j = await res.json();
		updateLobby({ rooms: j.rooms || [], loading: false, error: "" });
	} catch {
		updateLobby({ loading: false, error: "Serveur injoignable pour l'instant (il se réveille peut-être, réessaie dans quelques secondes)." });
	}
}

function rememberRoom(code: string, name: string, password: string) {
	if (settings.lastCode === code && settings.recent?.[0]?.name === name) return;
	settings.lastCode = code;
	settings.lastPassword = password;
	settings.recent = [{ code, name }, ...(settings.recent || []).filter((r) => r.code !== code)].slice(0, 6);
}

function onMessage(m: any) {
	switch (m.type) {
		case "pong": {
			const t1 = Date.now(),
				rtt = t1 - m.t;
			state.rtt = rtt;
			if (rtt <= bestRtt * 1.5 + 5) {
				bestRtt = Math.min(bestRtt, rtt);
				update({ offset: m.s - (m.t + t1) / 2 });
			}
			return;
		}
		case "welcome": {
			retry = 0;
			welcomeAt = Date.now();
			if (target) {
				// Après une création, les reconnexions rejoignent la salle par son code
				target.action = { type: "join", code: m.code, password: target.action.password };
			}
			if (Array.isArray(m.reactions)) state.reactionList = m.reactions;
			update({ you: m.you, conn: "online", connMsg: "", chat: m.chat || [], unread: 0 });
			updateLobby({ pending: "", passwordFor: "", error: "" });
			return;
		}
		case "state": {
			// File et historique inchangés : le serveur ne les renvoie pas, on garde les nôtres
			if (m.room?.same) {
				if (!state.room?.queue) return; // ne devrait pas arriver : on attend le prochain état complet
				m.room.queue = state.room.queue;
				m.room.history = (state.room as any).history;
			}
			if (bestRtt === Infinity) state.offset = m.serverNow - Date.now();
			if (m.room?.code && target) rememberRoom(m.room.code, m.room.name, target.action.password);
			{
				// On ne relance une vérification que si la lecture de la salle a changé (pas pour un simple statut de membre)
				const r = m.room;
				const sig = r ? [r.current, r.queue?.[r.current]?.uid, r.playing, r.startedAt, r.pausedPos, r.waiting?.uid, r.waiting?.ready].join("|") : "";
				update({ room: m.room });
				// Ma photo de profil : envoyée en arrivant dans une salle (et après chaque reconnexion)
				if (r && (r.code !== avatarSentFor || welcomeAt > avatarSentAt)) {
					avatarSentFor = r.code;
					avatarSentAt = Date.now();
					void sendMyAvatar();
				}
				if (sig !== lastPlaySig) {
					lastPlaySig = sig;
					kick();
				}
			}
			takeSnapshot();
			// Publication automatique du morceau en cours sur Discord (par l'hôte seulement)
			// Publication auto sur Discord : faite par le serveur. On lui dit juste si mon webhook doit recevoir les morceaux de la salle.
			if (m.room?.code) {
				const auto = !!(settings.discordAutoPost && settings.discordWebhook);
				const sig = `${m.room.code}|${welcomeAt}|${auto ? settings.discordWebhook : ""}`;
				if (sig !== discordSig) {
					discordSig = sig;
					send({ type: "discordConfig", webhook: auto ? settings.discordWebhook.trim() : "", auto });
				}
			}
			return;
		}
		case "radioNeeded": {
			if (state.room?.hostId !== state.you) return;
			trackRadio(String(m.seed), m.exclude || [])
				.then((tracks) => tracks.length && send({ type: "add", radio: true, tracks }))
				.catch((e) => {
					trace.err.withContext("radio")(e);
					toast("Mode radio : impossible de trouver des morceaux similaires pour l'instant.");
				});
			return;
		}
		case "chat": {
			const e = m.entry;
			update({ chat: [...state.chat.slice(-199), e], unread: state.unread + (e.system ? 0 : 1) });
			if (e.system && (e.kind === "join" || e.kind === "leave" || e.kind === "host") && Date.now() - welcomeAt > 1500) toast(e.text, "info");
			if (!e.system && e.fromId !== state.you) {
				const mention = mentionsMe(e.text);
				if (!pageOpen()) domNotify(mention ? `${e.from} t'a mentionné` : e.from, e.text, colorFor(e.fromId || e.from));
				else if (mention) toast(`${e.from} t'a mentionné : ${e.text}`, "info");
			}
			return;
		}
		case "reaction": {
			const r = { id: ++reactionId, emoji: m.emoji, from: m.from, x: 10 + Math.random() * 80, t: Date.now() };
			update({ reactions: [...state.reactions.filter((x) => Date.now() - x.t < 3000), r] });
			return;
		}
		case "avatarResult":
			onAvatarResult(m);
			return;
		case "discordResult":
			onDiscordResult(m);
			return;
		case "reportSaved":
			update({ reportId: String(m.id || "") });
			toast(`Rapport envoyé · code ${m.id}`, "info");
			return;
		case "rooms":
			return updateLobby({ rooms: m.rooms || [] });
		case "searchResults":
			return update({ results: m });
		case "error":
			if (m.fatal) {
				const code = target?.action.type === "join" ? target.action.code : "";
				target = null;
				close();
				if (m.code === "needPassword" || m.code === "badPassword") {
					update({ conn: "off", room: null, connMsg: "" });
					updateLobby({ pending: "", passwordFor: code, error: m.code === "badPassword" ? m.msg : "" });
				} else {
					if (m.code === "notFound" && settings.lastCode === code) settings.lastCode = "";
					update({ conn: "error", connMsg: m.msg, room: null });
					updateLobby({ pending: "" });
				}
			} else toast(m.msg);
			return;
	}
}

function onOpen() {
	if (!target) return;
	const restore = target.action.type === "join" ? snapshotFor(target.action.code) : undefined;
	send({ ...target.action, name: target.name, caps: ["delta"], ...(restore ? { restore } : {}) });
	send({ type: "ping", t: Date.now() });
}

function onClose() {
	ws = null;
	update({ room: null });
	if (!target) {
		if (state.conn !== "error") update({ conn: "off" });
		return;
	}
	const delay = Math.min(15000, 1000 * 2 ** retry++);
	update({ conn: "reconnecting", connMsg: `reconnexion dans ${Math.round(delay / 1000)} s` });
	const my = gen;
	safeTimeout(unloads, () => my === gen && target && open(), delay);
}

function close() {
	gen++;
	try {
		ws?.close();
	} catch {}
	ws = null;
}

function open() {
	if (!target) return;
	close();
	const my = ++gen;
	bestRtt = Infinity;
	update({ conn: "connecting", connMsg: "" });
	if (target.url.startsWith("ws://") && !isLocal(target.url)) {
		target = null;
		updateLobby({ pending: "" });
		return update({ conn: "error", connMsg: "Le plugin a besoin d'un serveur sécurisé (wss://), par exemple hébergé en ligne." });
	}
	try {
		ws = new WebSocket(target.url);
	} catch {
		target = null;
		updateLobby({ pending: "" });
		return update({ conn: "error", connMsg: "Adresse du serveur invalide" });
	}
	const sock = ws;
	sock.onopen = () => my === gen && onOpen();
	sock.onmessage = (e) => {
		if (my !== gen) return;
		try {
			onMessage(JSON.parse(String(e.data)));
		} catch (err) {
			trace.err.withContext("onMessage")(err);
		}
	};
	sock.onclose = () => my === gen && onClose();
}

function start(name: string, action: Action) {
	settings.name = name.trim().slice(0, 24);
	target = { url: normalizeUrl(settings.serverUrl), name: settings.name || tidalProfileName() || "Anonyme", action };
	retry = 0;
	update({ chat: [], unread: 0, conn: "connecting", connMsg: "" });
	updateLobby({ pending: action.type, error: "" });
	open();
}

export const createRoom = (name: string, roomName: string, isPublic: boolean, password: string) =>
	start(name, { type: "create", roomName: roomName.trim(), isPublic, password });
export const joinRoom = (name: string, code: string, password = "") => start(name, { type: "join", code: code.trim().toUpperCase(), password });

export function leave() {
	send({ type: "leave" });
	snapshot = null;
	settings.lastSnapshot = null;
	target = null;
	settings.lastCode = "";
	close();
	update({ conn: "off", connMsg: "", room: null, follow: false, chat: [] });
	updateLobby({ pending: "" });
	refreshRooms();
}

// Copie fiable dans Tidal : l'API presse-papiers moderne peut échouer sans rien dire dans l'appli,
// on passe donc d'abord par une zone de texte temporaire (méthode classique), puis on vérifie.
export async function copyText(text: string): Promise<boolean> {
	let ok = false;
	try {
		const ta = document.createElement("textarea");
		ta.value = text;
		ta.setAttribute("readonly", "");
		ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;";
		document.body.appendChild(ta);
		ta.focus();
		ta.select();
		ok = document.execCommand("copy");
		ta.remove();
	} catch {}
	if (!ok) {
		try {
			await navigator.clipboard.writeText(text);
			ok = true;
		} catch {}
	}
	return ok;
}

export const inviteText = () => {
	const r = state.room;
	if (!r) return "";
	return `🎧 Rejoins-moi sur TidalSync ! Salle « ${r.name} » — code ${r.code}${r.locked ? " (demande-moi le mot de passe)" : ""}.\nDans Tidal : bouton TidalSync en bas à droite (ou Ctrl+Shift+Y) → « Rejoindre avec un code ».`;
};

export async function copyInvite() {
	const r = state.room;
	if (!r) return;
	if (await copyText(inviteText())) toast("Invitation copiée : colle-la sur Discord !", "info");
	else toast(`Copie impossible. Code de la salle : ${r.code}`);
}

safeInterval(unloads, () => send({ type: "ping", t: Date.now(), rtt: state.rtt ?? undefined }), 4000);
unloads.add(() => {
	target = null;
	close();
});

// Rapport de bug : journal du plugin + état local, envoyé au serveur qui le garde sous un code
export function sendReport() {
	const l = readLocal();
	const q: any = (redux.store.getState() as any).playQueue ?? {};
	const els = (q.elements ?? []).slice(0, 12).map((e: any, i: number) => `${i === q.currentIndex ? ">" : ""}${e.mediaItemId}${e.context?.type === "UNKNOWN" ? "" : "/" + e.context?.type}`);
	const info = `v4 · Tidal joue ${l.trackId ?? "rien"} (${l.playing ? "lecture" : "pause"} ${Math.round(l.position)} ms) · file Tidal ${els.join(" ")} · suivi auto ${settings.autoFollow ? "oui" : "non"} · DJ ${state.follow ? "oui" : "non"} · latence ${settings.seekLatencyMs} ms`;
	send({ type: "report", info, log: getJournal().join("\n").slice(-40000) });
	toast("Envoi du rapport…", "info");
}
