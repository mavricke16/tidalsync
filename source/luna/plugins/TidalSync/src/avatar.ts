// Photos de profil des membres : photo de profil Tidal, photo importée, ou photo Discord (lien).
// Le serveur TidalSync garde la photo de chacun et la redistribue ; le plugin la charge en mémoire
// (data URL), pour ne pas dépendre des images externes que Tidal pourrait bloquer.
import { redux, TidalApi } from "@luna/lib";
import { normalizeUrl, send } from "./connection";
import { settings } from "./settings";
import { state, toast } from "./store";

export type AvatarSource = "tidal" | "photo" | "discord" | "initials";
export const AVATAR_EVENT = "tidalsync:avatar";
const httpBase = () => normalizeUrl(settings.serverUrl).replace(/^ws/i, "http").replace(/\/+$/, "");

// ---- Photo de profil Tidal ----
const tidalPictureUrl = (pic?: string | null) => {
	if (!pic) return null;
	if (/^https?:\/\//.test(pic)) return pic;
	if (/^[0-9a-f-]{36}$/i.test(pic)) return `https://resources.tidal.com/images/${pic.replace(/-/g, "/")}/320x320.jpg`;
	return null;
};
export async function tidalProfilePicture(): Promise<string | null> {
	try {
		const st: any = redux.store.getState();
		const uid = st?.user?.meta?.id ?? st?.session?.userId;
		if (!uid) return null;
		const inStore = tidalPictureUrl(st?.userProfiles?.[uid]?.picture);
		if (inStore) return inStore;
		// Profil pas encore chargé par Tidal : on le demande à l'API
		const headers = await TidalApi.getAuthHeaders();
		for (const url of [`https://api.tidal.com/v2/profiles/${uid}?${TidalApi.queryArgs()}`, `https://desktop.tidal.com/v2/profiles/${uid}?${TidalApi.queryArgs()}`]) {
			try {
				const res = await fetch(url, { headers });
				if (!res.ok) continue;
				const j = await res.json();
				const pic = tidalPictureUrl(j?.picture ?? j?.data?.picture ?? j?.profile?.picture);
				if (pic) return pic;
			} catch {}
		}
	} catch {}
	return null;
}

// ---- Photo importée : recadrée en carré et réduite à 160 px (≈ 10–20 Ko) ----
export function fileToAvatar(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		if (!/^image\//.test(file.type)) return reject(new Error("Ce fichier n'est pas une image"));
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			const S = 160;
			const c = document.createElement("canvas");
			c.width = c.height = S;
			const side = Math.min(img.naturalWidth, img.naturalHeight);
			c.getContext("2d")!.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, S, S);
			URL.revokeObjectURL(url);
			resolve(c.toDataURL("image/jpeg", 0.86));
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error("Image illisible"));
		};
		img.src = url;
	});
}

export const isDiscordImage = (u: string) => /^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\/\S+$/i.test(u.trim());

// ---- Envoi de ma photo au serveur (à la connexion et quand je la change) ----
let pendingResult: ((r: { ok: boolean; error?: string }) => void) | null = null;
export function onAvatarResult(m: { ok: boolean; error?: string }) {
	pendingResult?.(m);
	pendingResult = null;
}
export async function sendMyAvatar(showResult = false) {
	const src = (settings.avatarSource || "tidal") as AvatarSource;
	let url = "";
	if (src === "tidal") url = (await tidalProfilePicture()) ?? "";
	else if (src === "photo") url = settings.avatarPhoto || "";
	else if (src === "discord") url = isDiscordImage(settings.avatarDiscord || "") ? settings.avatarDiscord.trim() : "";
	if (state.conn !== "online") return;
	if (showResult) {
		pendingResult = (r) => {
			if (!r.ok) toast(`Photo de profil : ${r.error ?? "échec"}`);
			else if (src === "tidal" && !url) toast("Pas de photo sur ton profil Tidal : tes initiales sont affichées.", "info");
			else toast("Photo de profil mise à jour", "info");
		};
	}
	send({ type: "avatar", url });
}
export function setAvatarSource(src: AvatarSource) {
	settings.avatarSource = src;
	window.dispatchEvent(new Event(AVATAR_EVENT));
	void sendMyAvatar(true);
}

// ---- Affichage : photo d'un membre (mise en cache) ----
const cache = new Map<string, Promise<string | null>>();
export function memberAvatarSrc(code: string, id: string, ver: string): Promise<string | null> {
	const key = `${code}/${id}/${ver}`;
	let p = cache.get(key);
	if (!p) {
		p = (async () => {
			try {
				const res = await fetch(`${httpBase()}/avatar/${code}/${encodeURIComponent(id)}?v=${ver}`);
				if (!res.ok) return null;
				const blob = await res.blob();
				return await new Promise<string>((ok, ko) => {
					const fr = new FileReader();
					fr.onload = () => ok(String(fr.result));
					fr.onerror = ko;
					fr.readAsDataURL(blob);
				});
			} catch {
				return null;
			}
		})();
		cache.set(key, p);
		if (cache.size > 200) cache.delete(cache.keys().next().value!);
	}
	return p;
}
