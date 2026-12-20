import { TidalApi, redux } from "@luna/lib";

// Actions sur le compte Tidal de l'utilisateur, via l'API de Tidal (avec sa connexion).
const BASE = "https://desktop.tidal.com/v1";
const query = () => {
	try {
		return TidalApi.queryArgs();
	} catch {
		return `countryCode=${(redux.store.getState() as any).session?.countryCode ?? "FR"}&deviceType=DESKTOP`;
	}
};
const userId = () => String((redux.store.getState() as any).session?.userId ?? "");

async function api(method: string, path: string, body?: Record<string, string>, extraHeaders: Record<string, string> = {}) {
	const headers: Record<string, string> = { ...(await TidalApi.getAuthHeaders()), ...extraHeaders };
	let payload: string | undefined;
	if (body) {
		headers["content-type"] = "application/x-www-form-urlencoded";
		payload = new URLSearchParams(body).toString();
	}
	const res = await fetch(`${BASE}${path}${path.includes("?") ? "&" : "?"}${query()}`, { method, headers, body: payload });
	if (!res.ok) throw new Error(`Tidal ${res.status}`);
	return res;
}

export type RadioTrack = { id: string; title: string; artist?: string; duration: number; cover?: string };

const coverOf = (album: any) => (album?.cover ? `https://resources.tidal.com/images/${String(album.cover).replace(/-/g, "/")}/320x320.jpg` : undefined);
const toTrack = (t: any): RadioTrack => ({
	id: String(t.id),
	title: t.title + (t.version ? ` (${t.version})` : ""),
	artist: t.artists?.map((a: any) => a.name).join(", ") || t.artist?.name,
	duration: (t.duration ?? 0) * 1000,
	cover: coverOf(t.album),
});

// Morceaux similaires (« radio du morceau » de Tidal)
export async function trackRadio(seedId: string, exclude: string[] = [], count = 8): Promise<RadioTrack[]> {
	const res = await api("GET", `/tracks/${seedId}/radio?limit=50`);
	const j = await res.json();
	const skip = new Set(exclude.map(String));
	skip.add(String(seedId));
	const out: RadioTrack[] = [];
	for (const raw of j.items ?? []) {
		const t = raw.item ?? raw;
		if (!t?.id || skip.has(String(t.id)) || t.streamReady === false || t.allowStreaming === false) continue;
		skip.add(String(t.id));
		out.push(toTrack(t));
		if (out.length >= count) break;
	}
	return out;
}

// Ajouter un morceau à « Mes titres » (favoris)
export async function addFavorite(trackId: string) {
	const uid = userId();
	if (!uid) throw new Error("compte introuvable");
	await api("POST", `/users/${uid}/favorites/tracks`, { trackIds: String(trackId), onArtifactNotFound: "FAIL" });
}

// Créer une playlist avec les morceaux de la session
export async function saveAsPlaylist(title: string, trackIds: string[], description = "") {
	const uid = userId();
	if (!uid) throw new Error("compte introuvable");
	const created = await (await api("POST", `/users/${uid}/playlists`, { title, description })).json();
	const uuid = created.uuid;
	if (!uuid) throw new Error("création refusée");
	const ids = [...new Set(trackIds.map(String))];
	for (let i = 0; i < ids.length; i += 50) {
		// Tidal demande la version actuelle de la playlist (ETag) avant chaque ajout
		const head = await api("GET", `/playlists/${uuid}`);
		const etag = head.headers.get("etag") ?? "*";
		await api("POST", `/playlists/${uuid}/items`, { trackIds: ids.slice(i, i + 50).join(","), onDupes: "SKIP", onArtifactNotFound: "SKIP" }, { "If-None-Match": etag });
	}
	return uuid as string;
}
