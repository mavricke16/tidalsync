import { Album, MediaItem, PlayState, Playlist, redux, safeInterval } from "@luna/lib";

import { send } from "./connection";
import { trace, unloads } from "./index.safe";
import { settings } from "./settings";
import { canAdd, canControl, currentItem, expectedPos, state, toast, update, type Local } from "./store";

// Identifiant tel que Tidal l'attend : nombre pour le catalogue, texte sinon (morceaux importés avec Upload)
export const asItemId = (id: string): any => (/^\d+$/.test(id) ? Number(id) : id);

// ---- Lecture de l'état de Tidal ----
// Position en secondes : lecteur en direct si dispo (Luna récent), sinon état Redux extrapolé.
function livePosition(): number {
	const live = (PlayState as any).currentTime;
	if (typeof live === "number" && !isNaN(live) && live > 0) return live;
	const pc: any = PlayState.playbackControls;
	let t = pc?.latestCurrentTime ?? 0;
	if (pc?.playbackState === "PLAYING" && pc.latestCurrentTimeSyncTimestamp) t += (Date.now() - pc.latestCurrentTimeSyncTimestamp) / 1000;
	return t;
}
function readLocal(): Local {
	const ctx: any = PlayState.playbackContext;
	const trackId = ctx?.actualProductId != null ? String(ctx.actualProductId) : null;
	const tItem: any = trackId ? (redux.store.getState() as any).content?.mediaItems?.[trackId]?.item : undefined;
	const durationSec = ctx?.actualDuration ?? tItem?.duration ?? 0;
	return {
		trackId,
		playing: PlayState.playing,
		position: livePosition() * 1000,
		duration: durationSec * 1000,
		title: tItem ? tItem.title + (tItem.version ? ` (${tItem.version})` : "") : undefined,
		artist: tItem?.artists?.map((a: any) => a.name).join(", ") || tItem?.artist?.name,
	};
}

// Infos d'un morceau pour le serveur (titre, artiste, durée en ms, pochette)
export async function trackInfo(mediaItem: MediaItem) {
	const t: any = mediaItem.tidalItem;
	let cover: string | undefined;
	try {
		cover = await mediaItem.coverUrl({ res: "320" } as any);
	} catch {}
	return {
		id: String(mediaItem.id),
		title: t.title + (t.version ? ` (${t.version})` : ""),
		artist: t.artists?.map((a: any) => a.name).join(", ") || t.artist?.name,
		duration: (mediaItem.duration ?? 0) * 1000,
		cover,
		...(t.upload ? { upload: true } : {}),
	};
}

export async function collectTracks(collection: { mediaItems: () => Promise<AsyncIterable<MediaItem> | Iterable<MediaItem>> }, max = 500) {
	const out = [];
	for await (const mi of await collection.mediaItems()) {
		if (mi.contentType !== "track") continue;
		out.push(await trackInfo(mi));
		if (out.length >= max) break;
	}
	return out;
}

// Ajoute à la file un lien Tidal (morceau, album, playlist) en le résolvant directement dans Tidal.
export async function addFromLink(link: string, next = false) {
	const m = link.trim().match(/(track|album|playlist|mix)\/([A-Za-z0-9-]+)/i) ?? (/^\d+$/.test(link.trim()) ? [, "track", link.trim()] : null);
	if (!m) return toast("Lien Tidal non reconnu. Exemple : https://tidal.com/browse/track/12345678");
	const [, type, id] = m as string[];
	try {
		let tracks: any[] = [];
		if (type.toLowerCase() === "track") {
			const mi = await MediaItem.fromId(id);
			if (!mi) return toast("Morceau introuvable.");
			tracks = [await trackInfo(mi)];
		} else if (type.toLowerCase() === "album") {
			const album = await Album.fromId(id);
			if (!album) return toast("Album introuvable.");
			tracks = await collectTracks(album);
		} else {
			const pl = await Playlist.fromId(id);
			if (!pl) return toast("Playlist introuvable.");
			tracks = await collectTracks(pl);
		}
		if (!tracks.length) return toast("Aucun morceau trouvé.");
		send({ type: next ? "addNext" : "add", tracks });
	} catch (e) {
		trace.err.withContext("addFromLink")(e);
		toast("Impossible de lire ce lien.");
	}
}

export async function addCurrent(next = false) {
	const mi = await MediaItem.fromPlaybackContext();
	if (!mi) return toast("Aucun morceau en cours dans Tidal.");
	send({ type: next ? "addNext" : "add", tracks: [await trackInfo(mi)] });
}

// ---- Détection des actions faites à la main dans Tidal ----
// Quand quelqu'un change de morceau, met pause ou avance dans Tidal (sans passer par la page TidalSync),
// la salle suit automatiquement. Nos propres commandes sont marquées pour ne pas être prises pour des actions.
let selfFlag = false;
let lastSelfAt = 0;
let userIntentAt = 0;
let deniedToastAt = 0;
export function self<T>(fn: () => T, mark = true): T {
	selfFlag = true;
	if (mark) lastSelfAt = Date.now();
	try {
		return fn();
	} finally {
		selfFlag = false;
	}
}
const USER_ACTIONS = [
	"playQueue/ADD_NOW",
	"playQueue/ADD_NOW_REST_OF_TRACK_LIST",
	"playQueue/ADD_TRACK_LIST_TO_PLAY_QUEUE",
	"playQueue/MOVE_NEXT",
	"playQueue/MOVE_PREVIOUS",
	"playQueue/MOVE_TO",
	"playbackControls/PLAY",
	"playbackControls/PAUSE",
	"playbackControls/TOGGLE_PLAYBACK",
	"playbackControls/SEEK",
	"playbackControls/SEEK_BACKWARDS",
	"playbackControls/SEEK_FORWARDS",
	"playbackControls/SKIP_NEXT",
	"playbackControls/SKIP_PREVIOUS",
	"playbackControls/START_AT",
];
// Actions que Tidal fait aussi tout seul en fin de morceau (enchaînement) : ignorées dans les 3 dernières secondes
const AUTO_AT_END = new Set(["playQueue/MOVE_NEXT", "playbackControls/PLAY"]);
// Actions que Tidal peut déclencher lui-même juste après une de nos commandes (ignorées pendant 0,9 s)
const ECHO_AFTER_SELF = new Set(["playbackControls/PLAY", "playbackControls/PAUSE", "playbackControls/TOGGLE_PLAYBACK", "playbackControls/SEEK", "playQueue/MOVE_NEXT"]);
function onUserAction(type: string) {
	if (selfFlag) return;
	if (ECHO_AFTER_SELF.has(type) && Date.now() - lastSelfAt < 900) return;
	if (AUTO_AT_END.has(type)) {
		const l = readLocal();
		if (l.duration > 0 && l.position > l.duration - 3000) return;
	}
	userIntentAt = Date.now();
}
for (const type of USER_ACTIONS) {
	try {
		redux.intercept(type as any, unloads, () => void onUserAction(type));
	} catch (e) {
		trace.err.withContext("intercept " + type)(e);
	}
}

// ---- Suite de la playlist / de l'album lancé dans Tidal ----
// Quand on lance une playlist dans Tidal, sa file contient la suite ; on l'envoie à la salle
// pour qu'elle enchaîne les mêmes morceaux. Les morceaux insérés par TidalSync ont un contexte « UNKNOWN ».
function localContinuation(trackId: string) {
	try {
		const pq: any = (redux.store.getState() as any).playQueue;
		const els: any[] = pq?.elements ?? [];
		const i = pq?.currentIndex ?? -1;
		if (i < 0 || String(els[i]?.mediaItemId) !== trackId) return { ids: [] as string[], source: "" };
		if (els[i]?.context?.type === "UNKNOWN") return { ids: [], source: "" };
		const ids: string[] = [];
		for (const el of els.slice(i + 1)) {
			if (el?.context?.type === "UNKNOWN") break;
			ids.push(String(el.mediaItemId));
			if (ids.length >= 60) break;
		}
		return { ids, source: String(pq.sourceName || pq.sourceTrackListName || "") };
	} catch {
		return { ids: [] as string[], source: "" };
	}
}

async function infosFor(ids: string[]) {
	const out: any[] = new Array(ids.length);
	let next = 0;
	const worker = async () => {
		while (next < ids.length) {
			const k = next++;
			try {
				const mi = await MediaItem.fromId(ids[k]);
				out[k] = mi && mi.contentType === "track" ? await trackInfo(mi) : null;
			} catch {
				out[k] = { id: ids[k] };
			}
		}
	};
	await Promise.all([worker(), worker(), worker(), worker()]);
	return out.filter(Boolean);
}

// ---- « Lire ensuite » / « Ajouter à la file » faits dans Tidal ----
// Tidal met le morceau dans sa propre file ; on l'ajoute aussi dans la salle, au même endroit.
const QUEUE_ADDS: Record<string, (p: any) => "next" | "last" | null> = {
	"playQueue/ADD_NEXT": () => "next",
	"playQueue/ADD_LAST": () => "last",
	"playQueue/ADD_MEDIA_ITEMS_TO_QUEUE": (p) => (p?.options?.overwritePlayQueue || p?.options?.fromRemote ? null : p?.position === "next" ? "next" : p?.position === "last" ? "last" : null),
};
let lastQueueAdd = { key: "", t: 0 };
// Morceaux que TidalSync a lui-même mis dans la file de Tidal : Tidal peut confirmer l'ajout un peu après,
// il ne faut surtout pas le renvoyer à la salle (sinon doublons en boucle entre les membres).
const selfQueued = new Map<string, number>();
export const markSelfQueued = (id: string) => selfQueued.set(String(id), Date.now());
const isSelfQueued = (id: string) => Date.now() - (selfQueued.get(String(id)) ?? 0) < 20000;
function onQueueAdd(type: string, payload: any) {
	if (selfFlag || !state.room || !settings.autoFollow) return;
	const pos = QUEUE_ADDS[type]?.(payload);
	const ids: string[] = (payload?.mediaItemIds ?? []).map(String).filter((id: string) => !isSelfQueued(id)).slice(0, 100);
	if (!pos || !ids.length) return;
	// Un ajout fait juste après une de nos commandes est un écho de Tidal, pas un geste de l'utilisateur
	if (Date.now() - lastSelfQueueAt < 2500) return;
	// La même action peut passer par deux étapes dans Tidal : on ne l'envoie qu'une fois
	const key = pos + ids.join(",");
	if (key === lastQueueAdd.key && Date.now() - lastQueueAdd.t < 3000) return;
	lastQueueAdd = { key, t: Date.now() };
	if (!canAdd()) return toast("Seul l'hôte peut ajouter des morceaux dans cette salle.");
	infosFor(ids).then((tracks) => {
		if (!tracks.length) return;
		send({ type: pos === "next" ? "addNext" : "add", tracks });
		toast(`${tracks.length > 1 ? tracks.length + " morceaux ajoutés" : "Ajouté"} à la salle${pos === "next" ? ", juste après" : ""}`, "info");
	});
}
for (const type of Object.keys(QUEUE_ADDS)) {
	try {
		redux.intercept(type as any, unloads, (payload: any) => void onQueueAdd(type, payload));
	} catch (e) {
		trace.err.withContext("intercept " + type)(e);
	}
}

// ---- Préparer le prochain morceau de la salle dans la file de Tidal ----
// Ainsi, en fin de morceau, Tidal enchaîne tout seul sur le bon titre (pas de morceau parasite).
let preparedKey = "";
let lastSelfQueueAt = 0;
function localNextId(): string | null {
	try {
		const pq: any = (redux.store.getState() as any).playQueue;
		const el = pq?.elements?.[(pq?.currentIndex ?? -1) + 1];
		return el ? String(el.mediaItemId) : null;
	} catch {
		return null;
	}
}
function localUpcomingIndex(id: string, n = 10): number {
	try {
		const pq: any = (redux.store.getState() as any).playQueue;
		const i = pq?.currentIndex ?? -1;
		const els = pq?.elements ?? [];
		for (let k = i + 1; k < Math.min(els.length, i + 1 + n); k++) if (String(els[k].mediaItemId) === String(id)) return k;
	} catch {}
	return -1;
}
function inLocalUpcoming(id: string, n = 5): boolean {
	try {
		const pq: any = (redux.store.getState() as any).playQueue;
		const i = pq?.currentIndex ?? -1;
		return (pq?.elements ?? []).slice(i + 1, i + 1 + n).some((el: any) => String(el.mediaItemId) === id);
	} catch {
		return false;
	}
}
function prepareNext(currentUid: string, nextId: string, nextUid: string) {
	const key = currentUid + ">" + nextUid;
	if (preparedKey === key) return;
	// Jamais plus d'une insertion toutes les 4 s, et jamais un morceau déjà prévu juste après dans Tidal
	if (Date.now() - lastSelfQueueAt < 4000) return;
	if (localNextId() === nextId || inLocalUpcoming(nextId)) {
		preparedKey = key;
		return;
	}
	preparedKey = key;
	markSelfQueued(nextId);
	lastSelfQueueAt = Date.now();
	self(() => {
		const ps: any = PlayState;
		if (typeof ps.playNext === "function") ps.playNext([asItemId(nextId)]);
		else (redux.actions as any)["playQueue/ADD_NEXT"]({ mediaItemIds: [asItemId(nextId)], context: { type: "UNKNOWN" } });
	}, false);
}


// ---- Même morceau, identifiant différent ----
// Tidal peut jouer un morceau sous un autre identifiant que celui de la salle (autre version du même titre,
// catalogue d'un autre pays, morceau importé). Sans ça, on relancerait le morceau en boucle toutes les 4 s.
const alias = new Map<string, string>(); // identifiant local -> identifiant de la salle
let pendingPlay: { roomId: string; fromLocal: string | null; at: number } | null = null;
const norm = (t?: string) => (t ?? "").toLowerCase().replace(/\(.*?\)|\[.*?\]/g, "").replace(/[^a-z0-9\u00c0-\u024f]+/g, "");
function same(localId: string | null, item?: { id: string; title?: string | null; duration?: number | null } | null, local?: Local): boolean {
	if (!localId || !item) return false;
	if (localId === item.id || alias.get(localId) === item.id) return true;
	if (local && local.trackId === localId && local.title && item.title && norm(local.title) && norm(local.title) === norm(item.title)) {
		if (!item.duration || !local.duration || Math.abs(item.duration - local.duration) < 4000) {
			alias.set(localId, item.id);
			return true;
		}
	}
	return false;
}

// ---- Boucle de synchro ----
const last: Record<string, number> = {};
const ago = (k: string) => Date.now() - (last[k] ?? 0);
const reported = new Set<string>();
let lastStatus = "";
let busy = false;
let forceResync = false;
const playTries = new Map<string, number>();
let lastLocalTrack: string | null = null;
let trackChangedAt = 0;

// Bouton « Me resynchroniser » : relance le morceau de la salle et se recale tout de suite
export function resync() {
	for (const k of Object.keys(last)) delete last[k];
	reported.clear();
	playTries.clear();
	userIntentAt = 0;
	forceResync = true;
	toast("Resynchronisation…", "info");
}

function report(sync: string, syncMsg = "") {
	update({ sync, syncMsg });
	const key = sync + syncMsg + state.follow;
	if (key !== lastStatus) {
		lastStatus = key;
		send({ type: "status", status: sync, msg: syncMsg, follow: state.follow });
	}
}

async function act(key: string, cooldown: number, fn: () => unknown) {
	if (ago(key) < cooldown) return;
	last[key] = Date.now();
	try {
		await fn();
	} catch (e) {
		trace.err.withContext(key)(e);
	}
}

async function tick() {
	if (busy) return;
	busy = true;
	try {
		const local = readLocal();
		update({ local });
		if (local.trackId !== lastLocalTrack) {
			lastLocalTrack = local.trackId;
			trackChangedAt = Date.now();
		}
		const r = state.room;
		if (!r) return void (lastStatus = "");
		const item = currentItem();
		// Juste après qu'on a lancé le morceau de la salle, ce que Tidal joue est ce morceau-là, même sous un autre identifiant
		if (pendingPlay && Date.now() - pendingPlay.at < 6000 && userIntentAt < pendingPlay.at && local.trackId && local.trackId !== pendingPlay.fromLocal && item?.id === pendingPlay.roomId && local.trackId !== item.id) {
			alias.set(local.trackId, item.id);
			pendingPlay = null;
		}

		// Le premier à lire le morceau complète les infos de la file
		if (item && same(local.trackId, item, local) && (!item.title || !item.duration) && !reported.has(item.id)) {
			reported.add(item.id);
			const mi = await MediaItem.fromId(item.id);
			if (mi) send({ type: "trackInfo", ...(await trackInfo(mi)) });
		}

		// Dès que la salle a pris en compte mon changement, je rends la main (pas de bras de fer avec les autres)
		if (userIntentAt && Date.now() - userIntentAt > 1200 && item && same(local.trackId, item, local) && local.playing === r.playing && Math.abs(local.position - expectedPos()) < 2000) userIntentAt = 0;
		const recentIntent = userIntentAt > lastSelfAt && Date.now() - userIntentAt < 6000;
		const leading = canControl() && (state.follow || (settings.autoFollow && recentIntent));
		if (recentIntent && !canControl() && Date.now() - deniedToastAt > 8000 && Date.now() - userIntentAt < 1500) {
			deniedToastAt = Date.now();
			toast("L'hôte contrôle la lecture : ton changement est annulé.");
		}
		if (leading) {
			// Mode DJ, ou changement fait à la main dans Tidal : ça part vers la salle
			if (local.trackId && !same(local.trackId, item, local)) {
				if (ago("fTrack") > 3000) {
					last.fTrack = Date.now();
					const nextItem = r.queue[r.current + 1];
					const prevItem = r.queue[r.current - 1];
					if (same(local.trackId, nextItem, local)) send({ type: "next" });
					else if (same(local.trackId, prevItem, local)) send({ type: "prev" });
					else {
						const mi = await MediaItem.fromId(local.trackId);
						const info = mi ? await trackInfo(mi) : { id: local.trackId };
						const cont = localContinuation(local.trackId);
						const rest = cont.ids.length ? await infosFor(cont.ids) : undefined;
						send({ type: "playNow", track: info, pos: readLocal().position, playing: local.playing, ...(rest ? { rest, source: cont.source } : {}) });
					}
				}
			} else if (item) {
				const upNext = r.queue[r.current + 1];
				if (upNext && Date.now() - trackChangedAt > 1500) prepareNext(item.uid, upNext.id, upNext.uid);
				if (local.playing !== r.playing && ago("fPlay") > 1000) {
					last.fPlay = Date.now();
					send({ type: "seek", pos: local.position });
					send({ type: local.playing ? "play" : "pause" });
				} else if (Math.abs(local.position - expectedPos()) > 1500 && ago("fSeek") > 2000) {
					last.fSeek = Date.now();
					send({ type: "seek", pos: local.position });
				}
			}
			return report("synced", state.follow ? "Ton Tidal pilote la salle" : "Ton changement est envoyé à la salle");
		}

		if (!item) {
			if (local.playing && r.queue.length) await act("idlePause", 5000, () => self(() => PlayState.pause()));
			return report("synced", r.queue.length ? "File terminée" : "File vide");
		}
		const exp = expectedPos();
		const dur = item.duration || local.duration;
		if (!same(local.trackId, item, local)) {
			// Fin de morceau : Tidal enchaîne un peu avant la salle. On ne revient pas en arrière
			// sur le morceau qui se termine, on attend que la salle passe au suivant.
			const nextItem = r.queue[r.current + 1];
			if (r.playing && dur > 0 && exp > dur - 3000 && exp < dur + 4000) return report("syncing", "Morceau suivant…");
			if (same(local.trackId, nextItem, local) && r.playing && dur > 0 && exp > dur - 6000) return report("syncing", "Morceau suivant…");
			report("syncing", "Changement de morceau…");
			const triesSoFar = playTries.get(item.uid) ?? 0;
			// Après plusieurs essais ratés, on arrête de relancer en boucle : on prévient et on attend
			if (triesSoFar >= 5) return report("error", "Impossible de lire ce morceau ici · « Me resynchroniser » pour réessayer");
			return act("play", 3500, async () => {
				const tries = triesSoFar + 1;
				playTries.set(item.uid, tries);
				markSelfQueued(item.id);
				lastSelfQueueAt = Date.now();
				pendingPlay = { roomId: item.id, fromLocal: readLocal().trackId, at: Date.now() };
				// Chaque essai utilise une méthode différente : si l'une ne marche pas sur ce Tidal, la suivante prend le relais
				const id = asItemId(item.id);
				const A: any = redux.actions;
				const at = localUpcomingIndex(item.id);
				const method = tries === 1 && at >= 0 ? "moveTo" : (["addNow", "lunaPlay", "addNextThenMove", "addNowKeep"] as const)[(tries - (at >= 0 ? 2 : 1)) % 4];
				trace.log(`play ${item.id} essai ${tries} (${method})`);
				self(() => {
					if (method === "moveTo") A["playQueue/MOVE_TO"](at);
					else if (method === "addNow") A["playQueue/ADD_NOW"]({ context: { type: "UNKNOWN" }, mediaItemIds: [id], fromIndex: 0, overwritePlayQueue: true });
					else if (method === "lunaPlay") PlayState.play(id as any);
					else if (method === "addNowKeep") A["playQueue/ADD_NOW"]({ context: { type: "UNKNOWN" }, mediaItemIds: [id], fromIndex: 0 });
					else A["playQueue/ADD_NEXT"]({ mediaItemIds: [id], context: { type: "UNKNOWN" } });
					if (method !== "lunaPlay" && method !== "addNextThenMove") PlayState.play();
				});
				// Laisse à Tidal le temps d'ajouter le morceau avant de passer dessus
				if (method === "addNextThenMove") setTimeout(() => self(() => { A["playQueue/MOVE_NEXT"](); PlayState.play(); }), 700);
				if (tries === 3) {
					const mi = await MediaItem.fromId(item.id).catch(() => undefined);
					toast(
						item.upload
							? `« ${item.title ?? "Ce morceau"} » est un morceau importé (Upload) qui n'est pas accessible avec ton compte. Demande à ${item.addedBy ?? "la personne qui l'a ajouté"} de le partager avec toi.`
							: mi
								? `Tidal n'arrive pas à lancer « ${item.title ?? "ce morceau"} » chez toi.`
								: `« ${item.title ?? "Ce morceau"} » n'est pas disponible avec ton compte Tidal.`,
					);
				}
			});
		}
		const ending = r.playing && dur > 0 && exp > dur - 1500;
		if (r.playing !== local.playing && !ending) {
			report("syncing", r.playing ? "Reprise…" : "Pause…");
			return act(r.playing ? "resume" : "pause", 1200, () => self(() => (r.playing ? PlayState.play() : PlayState.pause())));
		}
		const drift = local.position - exp;
		if (forceResync) {
			forceResync = false;
			report("syncing", "Resynchronisation…");
			return act("seek", 0, () => self(() => PlayState.seek((exp + (r.playing ? settings.seekLatencyMs : 0)) / 1000)));
		}
		// Le bon morceau joue : on prépare le suivant de la salle dans la file de Tidal
		const upNext = r.queue[r.current + 1];
		if (upNext && same(local.trackId, item, local) && Date.now() - trackChangedAt > 1500) prepareNext(item.uid, upNext.id, upNext.uid);
		const tolerance = Date.now() - trackChangedAt < 3000 ? 2000 : 800;
		if (Math.abs(drift) > tolerance && (!dur || exp < dur - 2500)) {
			report("syncing", `Recalage (${(drift / 1000).toFixed(1)} s)`);
			return act("seek", 2000, () => self(() => PlayState.seek((exp + (r.playing ? settings.seekLatencyMs : 0)) / 1000)));
		}
		report("synced", `Écart ${(drift / 1000).toFixed(1)} s`);
	} finally {
		busy = false;
	}
}

safeInterval(unloads, () => void tick(), 500);
