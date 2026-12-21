import React from "react";

// Petit store observable pour l'interface React.
export type Item = { uid: string; id: string; title?: string | null; artist?: string | null; cover?: string | null; duration: number; addedBy?: string; addedById?: string; pinned?: boolean; votes?: string[]; upload?: boolean };
export type Member = { id: string; name: string; status: string; statusMsg?: string; follow?: boolean; rtt?: number | null; joinedAt?: number; avatar?: string | null; tidalName?: string | null };
export type RoomSettings = { control: "all" | "host"; add: "all" | "host"; queueMode: "normal" | "fair"; radio?: boolean };
export type Room = {
	code: string; name: string; isPublic: boolean; locked: boolean; hostId: string; settings: RoomSettings; allowAll: boolean;
	members: Member[]; queue: Item[]; current: number; ended: boolean;
	playing: boolean; startedAt: number; pausedPos: number; skipVotes: number; skipNeeded: number; history: (Item & { t: number })[]; searchAvailable: boolean;
};
export type Chat = { cid?: number; system?: boolean; kind?: string; from?: string; fromId?: string; text: string; t: number; replyTo?: { cid: number; from: string; text: string } };
export type Local = { trackId: string | null; playing: boolean; position: number; duration: number; title?: string; artist?: string };
export type RoomSummary = { code: string; name: string; locked: boolean; members: number; names: string[]; playing: boolean; nowPlaying: null | { title?: string; artist?: string; cover?: string } };
export type Reaction = { id: number; emoji: string; from: string; x: number; t: number };

export const state = {
	conn: "off" as "off" | "connecting" | "online" | "reconnecting" | "error",
	connMsg: "",
	room: null as Room | null,
	you: null as string | null,
	offset: 0,
	rtt: null as number | null,
	chat: [] as Chat[],
	unread: 0,
	replyTo: null as null | { cid: number; from: string; text: string },
	local: null as Local | null,
	sync: "idle",
	syncMsg: "",
	follow: false,
	reportId: "" as string,
	results: null as null | { q?: string; results?: any[]; error?: string },
	toast: null as null | { msg: string; t: number; kind?: "error" | "info" },
	reactions: [] as Reaction[],
	reactionList: ["🔥", "❤️", "😂", "😮", "👏", "🎉", "💀", "🥶", "🕺", "😭"],
	confirm: null as null | { title: string; message?: string; ok: string; danger?: boolean; icon?: string; resolve: (v: boolean) => void },
	lobby: { rooms: [] as RoomSummary[], loading: false, error: "", passwordFor: "" as string, pending: "" as "" | "create" | "join" },
	version: 0,
};
const listeners = new Set<() => void>();
export const update = (patch: Partial<typeof state>) => {
	Object.assign(state, patch);
	state.version++;
	for (const l of listeners) l();
};
export const updateLobby = (patch: Partial<typeof state.lobby>) => update({ lobby: { ...state.lobby, ...patch } });
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l));
export const useStore = () => {
	React.useSyncExternalStore(subscribe, () => state.version);
	return state;
};
export const toast = (msg: string, kind: "error" | "info" = "error") => update({ toast: { msg, t: Date.now(), kind } });
export const serverNow = () => Date.now() + state.offset;
export const isHost = () => !!state.room && state.room.hostId === state.you;
export const canControl = () => !!state.room && (isHost() || state.room.settings?.control !== "host");
export const canAdd = () => !!state.room && (isHost() || state.room.settings?.add !== "host");
export const currentItem = () => (state.room && !state.room.ended ? state.room.queue[state.room.current] : undefined);
export const expectedPos = () => {
	const r = state.room;
	if (!r) return 0;
	return r.playing ? serverNow() - r.startedAt : r.pausedPos;
};

// Couleur stable par personne (avatars)
const PALETTE = ["#33ffee", "#ff6b9d", "#ffb347", "#7c9cff", "#5ee08a", "#c084fc", "#ff7a59", "#4dd0e1", "#f4d35e", "#a3e635"];
export const colorFor = (id = "") => {
	let h = 0;
	for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
	return PALETTE[h % PALETTE.length];
};
// Le message me mentionne-t-il (@pseudo) ?
export const mentionsMe = (text: string) => {
	const me = state.room?.members.find((m) => m.id === state.you)?.name;
	if (!me) return false;
	const esc = me.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	return new RegExp(`@${esc}(?![\\w-])`, "i").test(text);
};

export const initials = (name = "?") =>
	name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((w) => w[0]?.toUpperCase() ?? "")
		.join("") || "?";

// Fenêtre de confirmation au style de TidalSync (à la place des fenêtres Windows)
export const ask = (opts: { title: string; message?: string; ok?: string; danger?: boolean; icon?: string }) =>
	new Promise<boolean>((resolve) => {
		state.confirm?.resolve(false);
		update({ confirm: { ok: "Confirmer", ...opts, resolve } });
	});
export const closeConfirm = (v: boolean) => {
	const c = state.confirm;
	update({ confirm: null });
	c?.resolve(v);
};
