import { Album, MediaItem, PlayState, Playlist, redux, safeInterval } from "@luna/lib";

import { LunaPlugin } from "@luna/core";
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
export function readLocal(): Local {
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
		...(t.upload || t.isUpload || t.uploaded || /upload|ugc|user_?upload/i.test(String(t.type ?? t.contentType ?? t.mediaType ?? "")) ? { upload: true } : {}),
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


// ======================================================================
// Moteur de synchro (v4)
// Inspiré de DesktopConnect (plugin officiel de l'auteur de Luna) :
//  - pour lancer un morceau : on vide la file de Tidal, on y ajoute le morceau, on ATTEND que Tidal confirme
//    qu'il l'a chargé (MEDIA_PRODUCT_TRANSITION), puis on lance la lecture et on se place au bon moment ;
//  - on reconnaît « notre » morceau par l'élément de la file (uid), pas par son numéro : Tidal (ou RealMax)
//    peut jouer un autre numéro pour le même titre ;
//  - un changement de morceau fait par la personne dans Tidal = une transition vers un élément qui n'est pas à nous.
// ======================================================================

// ---- Journal (pour les rapports de bug) ----
const journal: string[] = [];
export function log(msg: string) {
	const d = new Date();
	journal.push(`${d.toTimeString().slice(0, 8)}.${String(d.getMilliseconds()).padStart(3, "0")} ${msg}`);
	if (journal.length > 500) journal.splice(0, journal.length - 500);
}
export const getJournal = () => journal.slice();

// ---- Petits outils ----
const A = (): any => redux.actions;
const pq = (): any => (redux.store.getState() as any).playQueue ?? {};
const currentEl = (): any => {
	const q = pq();
	return q.elements?.[q.currentIndex ?? -1];
};
const elAfter = (): any => {
	const q = pq();
	return q.elements?.[(q.currentIndex ?? -1) + 1];
};
// Attend la prochaine action Tidal qui correspond (ou undefined après le délai)
function nextAction<T = any>(type: string, timeoutMs: number, match: (p: T) => boolean = () => true): Promise<T | undefined> {
	return new Promise((resolve) => {
		const u = new Set<any>();
		let done = false;
		const finish = (v: T | undefined) => {
			if (done) return;
			done = true;
			clearTimeout(timer);
			for (const f of u) {
				try {
					f();
				} catch {}
			}
			resolve(v);
		};
		const timer = setTimeout(() => finish(undefined), timeoutMs);
		redux.intercept(type as any, u as any, (p: any) => {
			try {
				if (match(p)) finish(p);
			} catch {}
		});
	});
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---- Nos propres commandes ----
let selfFlag = false;
let lastSelfAt = 0;
export function self<T>(fn: () => T, mark = true): T {
	selfFlag = true;
	if (mark) lastSelfAt = Date.now();
	try {
		return fn();
	} finally {
		selfFlag = false;
	}
}
let loading = false; // un chargement de morceau est en cours
let settleUntil = 0; // juste après un chargement, Tidal envoie encore des actions : on les ignore
const quiet = () => loading || Date.now() < settleUntil;

// Éléments de la file de Tidal ajoutés par TidalSync -> morceau de la salle (uid) correspondant
const owned = new Map<string, { roomUid: string; roomId: string }>();
// Élément de Tidal qui joue le morceau actuel de la salle
let loaded: { roomUid: string; roomId: string; elementUid?: string; playedId?: string } | null = null;
// Prochain morceau de la salle déjà préparé dans la file de Tidal (enchaînement sans coupure)
let prepared: { roomUid: string; roomId: string; elementUid?: string } | null = null;
// Même titre sous un autre numéro (autre version, autre pays, RealMax...)
const alias = new Map<string, string>(); // numéro joué -> numéro de la salle

const norm = (t?: string | null) => (t ?? "").toLowerCase().replace(/\(.*?\)|\[.*?\]/g, "").replace(/[^a-z0-9\u00c0-\u024f]+/g, "");
function matches(item: { uid: string; id: string; title?: string | null; duration?: number | null } | undefined | null, local: Local): boolean {
	if (!item) return false;
	const el = currentEl();
	const id = local.trackId;
	// Notre élément est toujours le courant dans la file de Tidal… mais seulement si Tidal joue bien ce morceau-là.
	// (Quand on lance un titre dans Tidal, le morceau change avant la file : sans ce contrôle, on recalait le nouveau morceau.)
	const sameId = !id || id === item.id || alias.get(id) === item.id || id === playIdOf.get(item.id) || (el && String(el.mediaItemId) === id);
	if (loaded && loaded.roomUid === item.uid && loaded.elementUid && el?.uid === loaded.elementUid) {
		// Le numéro que Tidal joue pour notre élément est appris au premier passage (Tidal peut jouer une autre version du titre).
		// Ensuite, un autre numéro = la personne a lancé autre chose dans Tidal.
		if (id && !loaded.playedId) loaded.playedId = id;
		if (sameId || id === loaded.playedId) return true;
	}
	if (!id) return false;
	// Même numéro, ou numéro appris quand Tidal a chargé NOTRE élément sous un autre numéro.
	// (Plus de reconnaissance par le titre : un autre morceau du même nom lancé dans Tidal était pris pour celui de la salle.)
	const ok = id === item.id || alias.get(id) === item.id;
	if (ok) loaded = { roomUid: item.uid, roomId: item.id, elementUid: el?.uid };
	return ok;
}
function sameTrack(localId: string | null, item?: { id: string } | null) {
	return !!localId && !!item && (localId === item.id || alias.get(localId) === item.id);
}

// ---- Ce que la personne fait à la main dans Tidal ----
let userIntentAt = 0; // lecture / pause / avance rapide
let trackIntent: { at: number; productId: string } | null = null; // changement de morceau
let deniedToastAt = 0;
const CONTROL_ACTIONS = [
	"playbackControls/PLAY",
	"playbackControls/PAUSE",
	"playbackControls/TOGGLE_PLAYBACK",
	"playbackControls/SEEK",
	"playbackControls/SEEK_BACKWARDS",
	"playbackControls/SEEK_FORWARDS",
];
// Tidal (et RealMax) envoient eux-mêmes des « pause » / « lecture » / « saut » autour d'un changement de morceau.
// Un geste n'est donc retenu qu'après 0,7 s, s'il n'y a pas eu de changement de morceau autour, et si l'état a vraiment changé.
let pendingGesture: { type: string; at: number; payload: any } | null = null;
let lastTransitionAt = 0;
function onControlAction(type: string, payload: any) {
	if (selfFlag || quiet()) return;
	if (type !== "playbackControls/SEEK" && Date.now() - lastSelfAt < 900) return;
	// Tidal se met en pause / relance tout seul en fin de morceau
	const l = readLocal();
	if (l.duration > 0 && l.position > l.duration - 2500) return;
	pendingGesture = { type, at: Date.now(), payload };
}
function checkGesture(local: Local, roomPlaying: boolean, exp: number) {
	const g = pendingGesture;
	if (!g || Date.now() - g.at < 700) return;
	pendingGesture = null;
	const kind = g.type.split("/")[1];
	if (lastTransitionAt > g.at - 1500) return log(`ignoré: ${kind} (changement de morceau en même temps)`);
	if (quiet()) return log(`ignoré: ${kind} (chargement en cours)`);
	const seekish = kind.startsWith("SEEK");
	const real = seekish ? Math.abs(local.position - exp) > 2000 : local.playing !== roomPlaying;
	if (!real) return log(`ignoré: ${kind} (rien n'a changé)`);
	userIntentAt = Date.now();
	log(`geste: ${kind}${g.payload !== undefined ? " " + JSON.stringify(g.payload) : ""}`);
}
for (const type of CONTROL_ACTIONS) {
	try {
		redux.intercept(type as any, unloads, (p: any) => void onControlAction(type, p));
	} catch (e) {
		trace.err.withContext("intercept " + type)(e);
	}
}
// Un clic sur un titre, « suivant », « précédent » fait par la personne dans Tidal passe par ces commandes.
// (Un remplacement par RealMax, lui, n'en envoie aucune : c'est ce qui permet de les distinguer.)
let lastUserPlayAt = 0;
for (const type of ["playQueue/ADD_NOW", "playQueue/MOVE_NEXT", "playQueue/MOVE_PREVIOUS", "playQueue/MOVE_TO", "playQueue/ADD_TRACK_LIST_TO_PLAY_QUEUE"]) {
	try {
		redux.intercept(type as any, unloads, () => {
			if (!selfFlag && !loading) lastUserPlayAt = Date.now();
		});
	} catch {}
}
// Transitions : Tidal vient de charger un élément de sa file
try {
	redux.intercept("playbackControls/MEDIA_PRODUCT_TRANSITION" as any, unloads, (p: any) => void onTransition(p));
} catch (e) {
	trace.err.withContext("intercept transition")(e);
}
function onTransition(p: any) {
	const ref: string | undefined = p?.mediaProduct?.referenceId;
	const productId = p?.mediaProduct?.productId != null ? String(p.mediaProduct.productId) : "";
	const mine = ref ? owned.get(ref) : undefined;
	lastTransitionAt = Date.now();
	log(`transition ${productId} ${mine ? "(à nous: " + mine.roomId + ")" : "(Tidal)"}${loading ? " pendant chargement" : ""}`);
	if (loading) return; // le chargeur s'en occupe
	if (mine) {
		lastOwnedAt = Date.now();
		if (productId && productId !== mine.roomId) alias.set(productId, mine.roomId);
		// Passage sur le morceau suivant préparé alors que celui de la salle est loin d'être fini : c'est un « suivant » fait à la main
		const cur = state.room ? currentItem() : undefined;
		if (cur && mine.roomUid !== cur.uid && state.room?.playing) {
			const dur = cur.duration || 0;
			if (!dur || expectedPos() < dur - 4000) {
				log(`geste: passage manuel sur ${mine.roomId}`);
				trackIntent = { at: Date.now(), productId: mine.roomId };
			}
		}
		loaded = { roomUid: mine.roomUid, roomId: mine.roomId, elementUid: ref };
		if (prepared?.elementUid === ref) prepared = null;
		settleUntil = Date.now() + 1500;
		return;
	}
	if (!state.room || !productId) return;
	// Juste après le début d'un morceau de la salle, avec RealMax : peut-être un remplacement par la meilleure version
	if (ref && Date.now() - lastOwnedAt < 25000 && Date.now() - lastUserPlayAt > 4000) {
		swapCandidate = { ref, productId, at: Date.now() };
		return;
	}
	// Pas un élément à nous : la personne a lancé quelque chose dans Tidal
	trackIntent = { at: Date.now(), productId };
}

// ---- « Lire ensuite » / « Ajouter à la file » faits dans Tidal ----
const QUEUE_ADDS: Record<string, (p: any) => "next" | "last" | null> = {
	"playQueue/ADD_NEXT": () => "next",
	"playQueue/ADD_LAST": () => "last",
	"playQueue/ADD_MEDIA_ITEMS_TO_QUEUE": (p) => (p?.options?.overwritePlayQueue || p?.options?.fromRemote ? null : p?.position === "next" ? "next" : p?.position === "last" ? "last" : null),
};
let lastQueueAdd = { key: "", t: 0 };
function onQueueAdd(type: string, payload: any) {
	if (selfFlag || quiet() || !state.room || !settings.autoFollow) return;
	const pos = QUEUE_ADDS[type]?.(payload);
	const ids: string[] = (payload?.mediaItemIds ?? []).map(String).slice(0, 100);
	if (!pos || !ids.length) return;
	const key = ids.join(",");
	if (key === lastQueueAdd.key && Date.now() - lastQueueAdd.t < 3000) return;
	lastQueueAdd = { key, t: Date.now() };
	log(`ajout dans Tidal: ${pos} ${ids.join(",")}`);
	if (!canAdd()) {
		toast("Seul l'hôte peut ajouter des morceaux dans cette salle.");
		return;
	}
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

// ---- Charger un morceau de la salle dans Tidal ----
const LOAD_TIMEOUT = 10000;
const failures = new Map<string, number>(); // uid de la salle -> échecs
const unreachable = new Map<string, "upload" | "absent">(); // morceaux que ce compte Tidal ne voit pas
let loadingUid = "";
async function loadItem(item: { uid: string; id: string; title?: string | null; upload?: boolean; addedBy?: string }, why: string) {
	if (loading) return;
	loading = true;
	loadingUid = item.uid;
	const t0 = Date.now();
	log(`chargement ${item.id} « ${item.title ?? "?"} » (${why})`);
	try {
		// Tidal ne charge pas un morceau qu'il ne connaît pas encore : on récupère d'abord ses infos
		let known = await ensureKnown(item.id);
		if (!known) {
			await sleep(800);
			known = await ensureKnown(item.id);
		}
		if (!known) {
			// Tidal ne trouve pas ce morceau avec ce compte : morceau importé par quelqu'un d'autre, ou pas disponible dans le pays.
			// Inutile d'insister (ça bloquait la salle) : on abandonne tout de suite, proprement.
			log(`infos du morceau ${item.id} introuvables : pas accessible avec ce compte`);
			unreachable.set(item.uid, item.upload || /\s-\s/.test(item.title ?? "") ? "upload" : "absent");
			failures.set(item.uid, 3);
			if (PlayState.playing) self(() => PlayState.pause());
			const w = (state.room as any)?.waiting;
			if (w?.uid === item.uid) send({ type: "ready", uid: item.uid }); // la salle ne nous attend pas
			const who = item.addedBy ?? "la personne qui l'a ajouté";
			toast(
				unreachable.get(item.uid) === "upload"
					? `« ${item.title ?? "Ce morceau"} » est sûrement un morceau importé par ${who} : Tidal ne le rend pas accessible aux autres comptes. Tu reprendras au morceau suivant.`
					: `« ${item.title ?? "Ce morceau"} » n'est pas disponible avec ton compte Tidal. Tu reprendras au morceau suivant.`,
			);
			return;
		}
		const playId = await resolvePlayId(item.id);
		const id = asItemId(playId);
		const q = pq();
		const repeat = q.repeatMode;
		// Tidal confirme le chargement par une transition vers l'élément ajouté
		const before = new Set<string>((pq().elements ?? []).map((e: any) => e?.uid));
		const confirmed = nextAction<any>("playbackControls/MEDIA_PRODUCT_TRANSITION", LOAD_TIMEOUT, (p) => {
			const ref = p?.mediaProduct?.referenceId;
			return !!ref && (owned.get(ref)?.roomUid === item.uid || ref === currentEl()?.uid);
		});
		self(() => {
			// File vidée puis morceau ajouté : Tidal le charge sans le lancer (comme DesktopConnect)
			A()["playQueue/CLEAR_QUEUE"]();
			const One = (redux as any).RepeatMode?.One;
			if (repeat !== undefined && repeat !== One) A()["playQueue/SET_REPEAT_MODE"](repeat);
			A()["playQueue/ADD_NEXT"]({ context: { type: "UNKNOWN" }, mediaItemIds: [id] });
		});
		// Notre élément : le nouveau de la file qui porte ce morceau
		const els: any[] = pq().elements ?? [];
		const ourIdx = els.findIndex((e: any) => e && !before.has(e.uid) && (String(e.mediaItemId) === String(item.id) || String(e.mediaItemId) === playId));
		const added: string | undefined = els[ourIdx]?.uid;
		if (added) owned.set(added, { roomUid: item.uid, roomId: item.id });
		// Tidal a gardé l'ancien morceau en cours (file pas vraiment vidée) : on passe sur le nôtre
		if (ourIdx >= 0 && ourIdx !== (pq().currentIndex ?? -1)) {
			log(`file pas vidée par Tidal, passage sur l'élément ${ourIdx}`);
			self(() => A()["playQueue/MOVE_TO"](ourIdx));
		}
		prepared = null;
		// Tidal à l'arrêt (rien en cours) : il met le morceau dans la file sans le charger. On le relance par étapes.
		const ourIndex = () => (pq().elements ?? []).findIndex((e: any) => e && owned.get(e.uid)?.roomUid === item.uid);
		const within = (ms: number) => Promise.race([confirmed, sleep(ms).then(() => undefined)]);
		let t = await within(1500);
		if (!t) {
			log("Tidal n'a pas chargé le morceau, relance : lecture");
			self(() => {
				const i = ourIndex();
				if (i >= 0 && i !== (pq().currentIndex ?? -1)) A()["playQueue/MOVE_TO"](i);
				PlayState.play();
			});
			t = await within(2000);
		}
		if (!t) {
			log("toujours rien, relance : lire maintenant");
			const knownEls = new Set<string>((pq().elements ?? []).map((e: any) => e?.uid));
			self(() => A()["playQueue/ADD_NOW"]({ context: { type: "UNKNOWN" }, mediaItemIds: [id], fromIndex: 0, overwritePlayQueue: true }));
			for (const e of pq().elements ?? []) if (e && !knownEls.has(e.uid) && (String(e.mediaItemId) === String(item.id) || String(e.mediaItemId) === playId)) owned.set(e.uid, { roomUid: item.uid, roomId: item.id });
			t = await within(LOAD_TIMEOUT - 3500);
		}
		const el = currentEl();
		const elementUid: string | undefined = t?.mediaProduct?.referenceId ?? el?.uid ?? added;
		if (!t) {
			// Pas de confirmation : on regarde quand même si Tidal a le morceau
			const l = readLocal();
			if (!(l.trackId && (l.trackId === item.id || l.trackId === playId || (el && (String(el.mediaItemId) === item.id || String(el.mediaItemId) === playId) && l.trackId)))) throw new Error("Tidal n'a pas chargé le morceau (pas de transition)");
		}
		if (elementUid) owned.set(elementUid, { roomUid: item.uid, roomId: item.id });
		const played = t?.mediaProduct?.productId != null ? String(t.mediaProduct.productId) : readLocal().trackId;
		if (played && played !== item.id) {
			alias.set(played, item.id);
			log(`Tidal joue ${played} à la place de ${item.id} (même titre)`);
		}
		loaded = { roomUid: item.uid, roomId: item.id, elementUid };
		lastOwnedAt = Date.now();
		log(`chargé en ${Date.now() - t0} ms`);

		// Lecture et position, seulement si la salle est toujours sur ce morceau
		const r = state.room;
		if (r && currentItem()?.uid === item.uid) {
			if (r.playing) {
				const started = nextAction<any>("playbackControls/SET_PLAYBACK_STATE", 8000, (s) => s === "PLAYING");
				self(() => PlayState.play());
				const s = await started;
				if (!s && !PlayState.playing) log("lecture pas confirmée");
				await seekTo(true);
			} else {
				// En pause, Tidal refuse de sauter dans un morceau pas encore démarré : la position sera recalée à la reprise
				self(() => PlayState.pause());
			}
		}
		failures.delete(item.uid);
	} catch (e: any) {
		const n = (failures.get(item.uid) ?? 0) + 1;
		failures.set(item.uid, n);
		log(`échec du chargement (${n}) : ${e?.message ?? e}`);
		if (n === 2) {
			const mi = await MediaItem.fromId(item.id).catch(() => undefined);
			toast(
				item.upload
					? `« ${item.title ?? "Ce morceau"} » est un morceau importé (Upload) qui n'est pas accessible avec ton compte. Demande à ${item.addedBy ?? "la personne qui l'a ajouté"} de le partager avec toi.`
					: mi
						? `Tidal n'arrive pas à lancer « ${item.title ?? "ce morceau"} » chez toi.`
						: `« ${item.title ?? "Ce morceau"} » n'est pas disponible avec ton compte Tidal.`,
			);
		}
	} finally {
		loading = false;
		loadingUid = "";
		settleUntil = Date.now() + 1200;
		lastSelfAt = Date.now();
	}
}
// Se placer au bon moment. Tidal ignore parfois un saut juste après le démarrage : on vérifie et on recommence.
async function seekTo(playing: boolean) {
	for (let i = 0; i < 3; i++) {
		const target = expectedPos() + (playing ? settings.seekLatencyMs : 0);
		if (target < 1200 && i === 0) return;
		self(() => PlayState.seek(Math.max(0, target) / 1000));
		await sleep(700);
		const drift = readLocal().position - expectedPos();
		if (Math.abs(drift) < 1500) return;
		log(`saut ignoré par Tidal (écart ${(drift / 1000).toFixed(1)} s), nouvel essai`);
	}
}

// Morceaux dont Tidal a les infos en mémoire (indispensable pour qu'il accepte de les charger)
const knownIds = new Set<string>();
async function ensureKnown(id: string): Promise<boolean> {
	if (knownIds.has(id)) return true;
	const mi = await MediaItem.fromId(id).catch(() => undefined);
	if (mi) knownIds.add(id);
	return !!mi;
}

// ---- RealMax (plugin « meilleure qualité ») ----
// RealMax remplace un morceau qui démarre par sa meilleure version, qui repart alors de 0.
// Quand il est activé, on charge directement cette meilleure version : RealMax n'a plus rien à remplacer.
function realMaxOn(): boolean {
	try {
		const all = Object.values(((LunaPlugin as any)?.plugins ?? {}) as Record<string, any>);
		return all.some((p) => /realmax/i.test(String(p?.name ?? "")) && (p?.enabled ?? p?.store?.enabled ?? p?.store?.installed));
	} catch {
		return false;
	}
}
const playIdOf = new Map<string, string>(); // numéro de la salle -> numéro à donner à Tidal
async function resolvePlayId(id: string): Promise<string> {
	if (!realMaxOn()) return id;
	const cached = playIdOf.get(id);
	if (cached) return cached;
	let out = id;
	try {
		const mi = await MediaItem.fromId(id);
		const mx: any = mi ? await Promise.race([(mi as any).max?.(), sleep(2500).then(() => undefined)]) : undefined;
		if (mx?.id != null && String(mx.id) !== id) {
			out = String(mx.id);
			alias.set(out, id);
			knownIds.add(out);
			log(`meilleure version (RealMax) : ${id} -> ${out}`);
		}
	} catch {}
	playIdOf.set(id, out);
	return out;
}
let lastOwnedAt = 0; // dernier morceau de la salle lancé par nous (pour reconnaître un remplacement de RealMax)
let swapCandidate: { ref: string; productId: string; at: number } | null = null;
async function checkSwap(item: { uid: string; id: string; title?: string | null; artist?: string | null; duration?: number | null }) {
	const c = swapCandidate;
	if (!c) return;
	swapCandidate = null;
	try {
		const mi: any = await MediaItem.fromId(c.productId);
		const t = mi?.tidalItem;
		const sameTitle = !!t?.title && !!item.title && norm(t.title) === norm(item.title);
		const artist = norm(t?.artist?.name ?? t?.artists?.[0]?.name ?? "");
		const sameArtist = !artist || !item.artist || norm(item.artist).includes(artist) || artist.includes(norm(item.artist));
		const durMs = (t?.duration ?? 0) * 1000;
		const sameDur = !durMs || !item.duration || Math.abs(durMs - item.duration) < 3000;
		if (sameTitle && sameArtist && sameDur) {
			alias.set(c.productId, item.id);
			owned.set(c.ref, { roomUid: item.uid, roomId: item.id });
			loaded = { roomUid: item.uid, roomId: item.id, elementUid: c.ref };
			settleUntil = Date.now() + 1500;
			log(`RealMax a remplacé ${item.id} par sa meilleure version ${c.productId} : on garde la synchro`);
			return;
		}
	} catch {}
	// Pas un remplacement : c'est bien la personne qui a changé de morceau
	trackIntent = { at: c.at, productId: c.productId };
}

// ---- Préparer le prochain morceau de la salle (enchaînement sans coupure) ----
function prepareNext(upNext: { uid: string; id: string } | undefined) {
	if (!upNext || quiet()) return;
	if (prepared?.roomUid === upNext.uid) return;
	if (!knownIds.has(upNext.id)) {
		void ensureKnown(upNext.id);
		return; // on l'ajoutera au prochain passage, une fois ses infos chargées
	}
	if (realMaxOn() && !playIdOf.has(upNext.id)) {
		void resolvePlayId(upNext.id);
		return;
	}
	const nextPlayId = playIdOf.get(upNext.id) ?? upNext.id;
	const after = elAfter();
	const afterOwned = after?.uid ? owned.get(after.uid) : undefined;
	// Déjà le bon morceau juste après dans Tidal (playlist lancée dans Tidal) : on l'adopte, sans doublon
	if (afterOwned?.roomUid === upNext.uid || (!afterOwned && after && (String(after.mediaItemId) === upNext.id || String(after.mediaItemId) === nextPlayId))) {
		if (after.uid) owned.set(after.uid, { roomUid: upNext.uid, roomId: upNext.id });
		prepared = { roomUid: upNext.uid, roomId: upNext.id, elementUid: after.uid };
		return;
	}
	self(() => A()["playQueue/ADD_NEXT"]({ context: { type: "UNKNOWN" }, mediaItemIds: [asItemId(nextPlayId)] }), false);
	const el = elAfter();
	if (el?.uid) owned.set(el.uid, { roomUid: upNext.uid, roomId: upNext.id });
	prepared = { roomUid: upNext.uid, roomId: upNext.id, elementUid: el?.uid };
	log(`prochain préparé : ${upNext.id}`);
}

// ---- Boucle de synchro ----
const last: Record<string, number> = {};
const ago = (k: string) => Date.now() - (last[k] ?? 0);
const reported = new Set<string>();
let lastStatus = "";
let busy = false;
let forceResync = false;
let lastLocalTrack: string | null = null;
let readySent = "";
let startArmed = "";
let trackChangedAt = 0;

// Bouton « Me resynchroniser » : recharge le morceau de la salle et se recale
export function resync() {
	for (const k of Object.keys(last)) delete last[k];
	reported.clear();
	failures.clear();
	unreachable.clear();
	userIntentAt = 0;
	pendingGesture = null;
	trackIntent = null;
	swapCandidate = null;
	loaded = null;
	prepared = null;
	forceResync = true;
	log("resynchronisation demandée");
	toast("Resynchronisation…", "info");
}

let lastStatusSent = 0;
let lastStatusText = "";
let statusTimer: ReturnType<typeof setTimeout> | null = null;
function report(sync: string, syncMsg = "") {
	if (state.sync !== sync || state.syncMsg !== syncMsg) update({ sync, syncMsg });
	// Les chiffres (écart, recalage) changent tout le temps : ils ne comptent pas comme un nouvel état
	const key = sync + syncMsg.replace(/-?[\d.,]+/g, "#");
	const changed = key !== lastStatus;
	if (changed && !syncMsg.startsWith("Écart") && !syncMsg.startsWith("Recalage")) log(`état: ${sync} ${syncMsg}`);
	if (changed && syncMsg.startsWith("Recalage")) log(`état: ${sync} ${syncMsg}`);
	lastStatus = key;
	const text = sync + "|" + syncMsg;
	if (text === lastStatusText) return;
	// Envoyé au serveur au plus une fois par seconde (sinon : serveur → état → nouvelle vérification → statut… en boucle)
	const sendNow = () => {
		statusTimer = null;
		lastStatusSent = Date.now();
		lastStatusText = state.sync + "|" + state.syncMsg;
		send({ type: "status", status: state.sync, msg: state.syncMsg, follow: false });
	};
	if (changed && Date.now() - lastStatusSent > 300) sendNow();
	else if (!statusTimer) statusTimer = setTimeout(sendNow, Math.max(0, 1000 - (Date.now() - lastStatusSent)));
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
		if (!r) {
			lastStatus = "";
			loaded = prepared = null;
			return;
		}
		const item = currentItem();
		if (loading) return report("syncing", "Chargement du morceau…");

		// Le premier à lire le morceau complète les infos de la file
		if (item && matches(item, local) && (!item.title || !item.duration) && !reported.has(item.id)) {
			reported.add(item.id);
			const mi = await MediaItem.fromId(item.id);
			if (mi) send({ type: "trackInfo", ...(await trackInfo(mi)) });
		}

		// Remplacement par RealMax à vérifier (même morceau en meilleure version ?)
		if (swapCandidate && item) await checkSwap(item);
		else if (swapCandidate && !item) {
			trackIntent = { at: swapCandidate.at, productId: swapCandidate.productId };
			swapCandidate = null;
		}

		const control = canControl();
		const intentFresh = trackIntent && Date.now() - trackIntent.at < 8000 ? trackIntent : null;

		// ---- La personne a changé de morceau dans Tidal ----
		if (intentFresh) {
			if (item && sameTrack(intentFresh.productId, item)) {
				trackIntent = null; // la salle est déjà dessus
			} else if (!control) {
				trackIntent = null;
				if (Date.now() - deniedToastAt > 8000) {
					deniedToastAt = Date.now();
					toast("L'hôte contrôle la lecture : ton changement est annulé.");
				}
			} else if (settings.autoFollow) {
				if (ago("fTrack") > 2500) {
					last.fTrack = Date.now();
					const nextItem = r.queue[r.current + 1];
					const prevItem = r.queue[r.current - 1];
					if (sameTrack(intentFresh.productId, nextItem)) send({ type: "next" });
					else if (sameTrack(intentFresh.productId, prevItem)) send({ type: "prev" });
					else {
						const mi = await MediaItem.fromId(intentFresh.productId);
						const info = mi ? await trackInfo(mi) : { id: intentFresh.productId };
						const cont = localContinuation(intentFresh.productId);
						const rest = cont.ids.length ? await infosFor(cont.ids) : undefined;
						send({ type: "playNow", track: info, pos: readLocal().position, playing: PlayState.playing, ...(rest ? { rest, source: cont.source } : {}) });
					}
					log(`changement envoyé à la salle : ${intentFresh.productId}`);
				}
				return report("synced", "Ton changement est envoyé à la salle");
			} else {
				trackIntent = null;
				if (Date.now() - deniedToastAt > 8000) {
					deniedToastAt = Date.now();
					toast("Ton morceau n'est pas envoyé à la salle : « Mes changements dans Tidal sont suivis » est désactivé dans ⚙. Utilise clic droit → « TidalSync : jouer maintenant ».");
				}
			}
		}

		if (!item) {
			if (local.playing && r.queue.length && !quiet()) await act("idlePause", 5000, () => self(() => PlayState.pause()));
			return report("synced", r.queue.length ? "File terminée" : "File vide");
		}

		const exp = expectedPos();
		const dur = item.duration || local.duration;
		const isMine = matches(item, local);
		if (isMine) checkGesture(local, r.playing, exp);
		else pendingGesture = null;
		// Un geste est en cours de vérification : on ne corrige rien pendant ce temps (sinon on l'annulerait)
		if (pendingGesture) return;
		const gestureFresh = userIntentAt > lastSelfAt && Date.now() - userIntentAt < 6000;

		// ---- Lecture / pause / avance faites dans Tidal (ou mode DJ) ----
		const leading = control && isMine && settings.autoFollow && gestureFresh;
		if (gestureFresh && !control && Date.now() - deniedToastAt > 8000 && Date.now() - userIntentAt < 1500) {
			deniedToastAt = Date.now();
			toast("L'hôte contrôle la lecture : ton changement est annulé.");
		}
		if (leading) {
			if (local.playing !== r.playing && ago("fPlay") > 1000) {
				last.fPlay = Date.now();
				send({ type: "seek", pos: local.position });
				send({ type: local.playing ? "play" : "pause" });
			} else if (Math.abs(local.position - exp) > 1500 && ago("fSeek") > 2000) {
				last.fSeek = Date.now();
				send({ type: "seek", pos: local.position });
			}
			if (userIntentAt && Date.now() - userIntentAt > 1500 && local.playing === r.playing && Math.abs(local.position - exp) < 2000) userIntentAt = 0;
			prepareNext(r.queue[r.current + 1]);
			return report("synced", "Ton changement est envoyé à la salle");
		}

		// ---- Suivre la salle ----
		if (!isMine) {
			// Fin de morceau : Tidal a peut-être déjà enchaîné sur le suivant préparé, on attend la salle
			const nextItem = r.queue[r.current + 1];
			const onNext = (loaded && nextItem && loaded.roomUid === nextItem.uid) || sameTrack(local.trackId, nextItem);
			if (r.playing && dur > 0 && exp > dur - 6000 && exp < dur + 5000 && (onNext || exp > dur - 2500)) return report("syncing", "Morceau suivant…");
			const fails = failures.get(item.uid) ?? 0;
			if (fails >= 3 && !forceResync) {
				const why = unreachable.get(item.uid);
				if (why) {
					// Le morceau n'existe pas pour nous : on attend en silence le suivant, et on ne bloque pas un départ synchronisé
					const w = (r as any).waiting;
					if (w?.uid === item.uid && readySent !== w.uid) { readySent = w.uid; send({ type: "ready", uid: w.uid }); }
					if (local.playing) await act("unreachPause", 3000, () => self(() => PlayState.pause()));
					return report("error", why === "upload" ? "Morceau importé par un autre : pas accessible avec ton compte" : "Morceau pas disponible avec ton compte");
				}
				return report("error", "Impossible de lire ce morceau ici · « Me resynchroniser » pour réessayer");
			}
			if (ago("load") < (fails ? 4000 : 1000) && !forceResync) return report("syncing", "Changement de morceau…");
			last.load = Date.now();
			forceResync = false;
			void loadItem(item, fails ? `nouvel essai ${fails + 1}` : "la salle a changé de morceau");
			return report("syncing", "Chargement du morceau…");
		}

		// Attente de départ : on se met au début du morceau, en pause, et on prévient qu'on est prêt
		const w = (r as any).waiting as { uid: string; ready: number; total: number } | null;
		if (w && w.uid === item.uid) {
			if (local.playing) {
				await act("waitPause", 800, () => self(() => PlayState.pause()));
				return report("syncing", "Départ synchronisé…");
			}
			// Remis exactement au point de départ (le morceau a déjà démarré chez nous, le saut est accepté)
			if (Math.abs(local.position - exp) > 350 && local.position > 300) {
				await act("waitSeek", 1200, () => self(() => PlayState.seek(Math.max(0, exp) / 1000)));
				return report("syncing", "Départ synchronisé…");
			}
			if (readySent !== w.uid) {
				readySent = w.uid;
				log(`prêt pour ${item.id}`);
				send({ type: "ready", uid: w.uid });
			}
			return report("syncing", `En attente des autres (${w.ready}/${w.total})…`);
		}

		// Départ programmé (la salle démarre dans quelques centaines de ms) : on lance pile à l'heure
		if (r.playing && exp < 0) {
			if (startArmed !== item.uid) {
				startArmed = item.uid;
				const uid = item.uid;
				log(`départ programmé dans ${Math.round(-exp)} ms`);
				setTimeout(() => {
					if (currentItem()?.uid === uid && state.room?.playing) self(() => PlayState.play());
				}, Math.max(0, -exp));
			}
			return report("syncing", "Départ…");
		}

		if (forceResync) {
			forceResync = false;
			report("syncing", "Resynchronisation…");
			void loadItem(item, "resynchronisation");
			return;
		}
		if (quiet()) return report("syncing", "Calage…");

		const ending = r.playing && dur > 0 && exp > dur - 1500;
		if (r.playing !== local.playing && !ending) {
			report("syncing", r.playing ? "Reprise…" : "Pause…");
			return act(r.playing ? "resume" : "pause", 1500, () => self(() => (r.playing ? PlayState.play() : PlayState.pause())));
		}
		prepareNext(r.queue[r.current + 1]);
		const drift = local.position - exp;
		if (!r.playing && local.position < 500) return report("synced", "En pause");
		// Début de morceau : on se cale finement (le morceau est déjà chargé grâce à l'attente de départ)
		// Morceau qui vient de changer dans Tidal : on attend que tout soit en place avant de recaler
		if (Date.now() - trackChangedAt < 1200 || Date.now() - lastTransitionAt < 1200) return report("syncing", "Calage…");
		const tolerance = exp < 8000 ? 450 : Date.now() - trackChangedAt < 4000 ? 2000 : 900;
		if (Math.abs(drift) > tolerance && (!dur || exp < dur - 2500)) {
			report("syncing", `Recalage (${(drift / 1000).toFixed(1)} s)`);
			return act("seek", 2500, () => {
				log(`recalage de ${(drift / 1000).toFixed(1)} s`);
				self(() => PlayState.seek((exp + (r.playing ? settings.seekLatencyMs : 0)) / 1000));
			});
		}
		report("synced", `Écart ${(drift / 1000).toFixed(1)} s`);
	} finally {
		busy = false;
	}
}

safeInterval(unloads, () => void tick(), 400);
// Appelé à chaque nouvel état de la salle : on réagit tout de suite au lieu d'attendre le prochain passage
export const kick = () => void tick();
