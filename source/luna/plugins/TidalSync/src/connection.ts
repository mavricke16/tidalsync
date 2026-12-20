import { redux, safeInterval, safeTimeout } from "@luna/lib";

import { trace, unloads } from "./index.safe";
import { DEFAULT_SERVER, settings } from "./settings";
import { state, toast, update, updateLobby } from "./store";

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

export function send(msg: object) {
	if (ws?.readyState === 1) ws.send(JSON.stringify(msg));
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
		case "state":
			if (bestRtt === Infinity) state.offset = m.serverNow - Date.now();
			if (m.room?.code && target) rememberRoom(m.room.code, m.room.name, target.action.password);
			return update({ room: m.room });
		case "chat": {
			const e = m.entry;
			update({ chat: [...state.chat.slice(-199), e], unread: state.unread + (e.system ? 0 : 1) });
			if (e.system && (e.kind === "join" || e.kind === "leave" || e.kind === "host") && Date.now() - welcomeAt > 1500) toast(e.text, "info");
			return;
		}
		case "reaction": {
			const r = { id: ++reactionId, emoji: m.emoji, from: m.from, x: 10 + Math.random() * 80, t: Date.now() };
			update({ reactions: [...state.reactions.filter((x) => Date.now() - x.t < 3000), r] });
			return;
		}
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
	send({ ...target.action, name: target.name });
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
	target = null;
	settings.lastCode = "";
	close();
	update({ conn: "off", connMsg: "", room: null, follow: false, chat: [] });
	updateLobby({ pending: "" });
	refreshRooms();
}

export function copyInvite() {
	const r = state.room;
	if (!r) return;
	const text = `🎧 Rejoins-moi sur TidalSync ! Salle « ${r.name} » — code ${r.code}${r.locked ? " (demande-moi le mot de passe)" : ""}.\nDans Tidal : bouton TidalSync en bas à droite (ou Ctrl+Shift+Y) → « Rejoindre avec un code ».`;
	navigator.clipboard.writeText(text).then(
		() => toast("Invitation copiée : colle-la sur Discord !", "info"),
		() => toast("Code de la salle : " + r.code, "info"),
	);
}

safeInterval(unloads, () => send({ type: "ping", t: Date.now(), rtt: state.rtt ?? undefined }), 4000);
unloads.add(() => {
	target = null;
	close();
});
