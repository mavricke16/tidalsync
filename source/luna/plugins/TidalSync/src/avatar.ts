// Photos de profil des membres : photo de profil Tidal, photo importée, ou photo Discord (lien).
// Le serveur TidalSync garde la photo de chacun et la redistribue ; le plugin la charge en mémoire
// (data URL), pour ne pas dépendre des images externes que Tidal pourrait bloquer.
import { redux, TidalApi } from "@luna/lib";
import { normalizeUrl, send } from "./connection";
import { settings } from "./settings";
import { state, toast } from "./store";
import { log } from "./sync";

export type AvatarSource = "tidal" | "photo" | "discord" | "initials";
export const AVATAR_EVENT = "tidalsync:avatar";
const httpBase = () => normalizeUrl(settings.serverUrl).replace(/^ws/i, "http").replace(/\/+$/, "");

// ---- Photo de profil Tidal ----
// Tidal range la photo à des endroits différents selon les versions : on essaie tout, dans l'ordre.
const tidalPictureUrl = (pic: any): string | null => {
	if (!pic) return null;
	if (typeof pic === "object") return tidalPictureUrl(pic.url ?? pic.href ?? pic.id ?? pic.uuid ?? pic["320x320"] ?? pic["750x750"] ?? Object.values(pic).find((v) => typeof v === "string"));
	if (typeof pic !== "string") return null;
	if (/^https?:\/\//.test(pic)) return /\.(jpe?g|png|webp)(\?|$)|images\.tidal|resources\.tidal|profile/i.test(pic) ? pic : null;
	if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(pic)) return `https://resources.tidal.com/images/${pic.replace(/-/g, "/")}/320x320.jpg`;
	return null;
};
const PIC_KEYS = ["picture", "profilePicture", "profileImage", "image", "imageUrl", "avatar", "pictureUrl", "imageId"];
const pickPicture = (o: any): string | null => {
	if (!o || typeof o !== "object") return null;
	for (const k of PIC_KEYS) {
		const u = tidalPictureUrl(o[k]);
		if (u) return u;
	}
	return null;
};
// Cherche dans l'état de Tidal un objet qui décrit mon compte et porte une photo
function findInStore(st: any, uid: string): string | null {
	const seen = new Set<any>();
	const walk = (o: any, depth: number): string | null => {
		if (!o || typeof o !== "object" || depth > 6 || seen.has(o)) return null;
		seen.add(o);
		const id = o.id ?? o.userId ?? o.uid;
		if (id != null && String(id) === uid) {
			const u = pickPicture(o) ?? pickPicture(o.profile) ?? pickPicture(o.meta);
			if (u) return u;
		}
		if (o[uid] && typeof o[uid] === "object") {
			const u = pickPicture(o[uid]) ?? pickPicture(o[uid].profile) ?? pickPicture(o[uid].meta);
			if (u) return u;
		}
		for (const k of Object.keys(o)) {
			if (k === "playQueue" || k === "content" || k === "entities" && depth > 1) continue;
			const u = walk(o[k], depth + 1);
			if (u) return u;
		}
		return null;
	};
	return walk(st?.user, 0) ?? walk(st?.userProfiles, 0) ?? walk(st?.profiles, 0) ?? walk(st, 0);
}
// Dernier recours : la petite photo affichée par Tidal dans le menu du compte
function findInPage(): string | null {
	const imgs = Array.from(document.querySelectorAll("img")) as HTMLImageElement[];
	for (const img of imgs) {
		const src = img.currentSrc || img.src;
		if (!/tidal\.com\/images|images\.tidal|profile/i.test(src)) continue;
		const host = img.closest("button, a, [role=button], [data-test], [class*=rofile], [class*=vatar], [class*=ccount]") as HTMLElement | null;
		const label = `${host?.getAttribute("aria-label") ?? ""} ${host?.getAttribute("data-test") ?? ""} ${host?.className ?? ""} ${img.alt} ${img.className}`;
		if (/profil|avatar|account|compte|user/i.test(label)) return src;
	}
	return null;
}
let lastSearch = "";
// ---- Pseudo Tidal ----
let profileName = "";
const cleanName = (v: any) => (typeof v === "string" && v.trim() && !v.includes("@") ? v.trim().slice(0, 32) : "");
function rememberName(j: any) {
	const n = cleanName(j?.name) || cleanName(j?.profileName) || cleanName(j?.data?.attributes?.name) || cleanName(j?.data?.attributes?.username) || cleanName(j?.username) || cleanName([j?.firstName, j?.lastName].filter(Boolean).join(" "));
	if (n) profileName = n;
}
export async function tidalName(): Promise<string> {
	try {
		const st: any = redux.store.getState();
		const meta = st?.user?.meta ?? {};
		const uid = String(meta.id ?? st?.session?.userId ?? "");
		const inStore = cleanName(meta.profileName) || cleanName(st?.userProfiles?.[uid]?.name) || cleanName(meta.firstName);
		if (inStore) return inStore;
		if (profileName) return profileName;
		if (!uid) return "";
		let headers: any = {};
		try { headers = await TidalApi.getAuthHeaders(); } catch {}
		const q = (() => { try { return TidalApi.queryArgs(); } catch { return "countryCode=US"; } })();
		for (const url of [`https://api.tidal.com/v2/profiles/${uid}?${q}`, `https://api.tidal.com/v1/users/${uid}?${q}`]) {
			try {
				const res = await fetch(url, { headers });
				if (res.ok) rememberName(await res.json());
				if (profileName) return profileName;
			} catch {}
		}
	} catch {}
	return "";
}
export const lastTidalPictureSearch = () => lastSearch;
export async function tidalProfilePicture(): Promise<string | null> {
	const tried: string[] = [];
	try {
		const st: any = redux.store.getState();
		const uid = String(st?.user?.meta?.id ?? st?.session?.userId ?? st?.user?.id ?? "");
		if (!uid) {
			tried.push("pas d'identifiant de compte");
		} else {
			const inStore = findInStore(st, uid);
			if (inStore) return (lastSearch = "état Tidal"), inStore;
			tried.push("état Tidal : rien");
			let headers: any = {};
			try { headers = await TidalApi.getAuthHeaders(); } catch {}
			const q = (() => { try { return TidalApi.queryArgs(); } catch { return "countryCode=US"; } })();
			for (const url of [
				`https://api.tidal.com/v2/profiles/${uid}?${q}`,
				`https://api.tidal.com/v1/users/${uid}?${q}`,
				`https://api.tidal.com/v2/profiles/me?${q}`,
				`https://openapi.tidal.com/v2/userPublicProfiles/${uid}?${q}&include=profileArt`,
				`https://desktop.tidal.com/v2/profiles/${uid}?${q}`,
			]) {
				try {
					const res = await fetch(url, { headers });
					const name = url.split("?")[0].replace("https://", "");
					if (!res.ok) { tried.push(`${name} ${res.status}`); continue; }
					const j = await res.json();
					rememberName(j);
					const pic = pickPicture(j) ?? pickPicture(j?.data) ?? pickPicture(j?.data?.attributes) ?? pickPicture(j?.profile)
						?? (Array.isArray(j?.included) ? j.included.map((x: any) => tidalPictureUrl(x?.attributes?.files?.[0]?.href) ?? pickPicture(x?.attributes)).find(Boolean) : null);
					if (pic) return (lastSearch = name), pic;
					tried.push(`${name} : pas de photo (${Object.keys(j ?? {}).slice(0, 8).join(",")})`);
				} catch (e: any) {
					tried.push(`erreur ${e?.message ?? e}`);
				}
			}
		}
		const inPage = findInPage();
		if (inPage) return (lastSearch = "page"), inPage;
		tried.push("page : rien");
	} catch (e: any) {
		tried.push(`erreur ${e?.message ?? e}`);
	}
	lastSearch = tried.join(" · ");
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

// Télécharge une image et la réduit à 160 px : le serveur l'accepte quel que soit le site d'origine
async function urlToAvatar(url: string): Promise<string | null> {
	try {
		const blob = await (await fetch(url)).blob();
		if (!/^image\//.test(blob.type)) return null;
		return await fileToAvatar(new File([blob], "photo", { type: blob.type }));
	} catch {
		return null;
	}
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
	if (src === "tidal") {
		url = (await tidalProfilePicture()) ?? "";
		log(url ? `Photo Tidal trouvée (${lastTidalPictureSearch()})` : `Photo Tidal introuvable : ${lastTidalPictureSearch()}`);
		if (url) url = (await urlToAvatar(url)) ?? url;
	}
	else if (src === "photo") url = settings.avatarPhoto || "";
	else if (src === "discord") url = isDiscordImage(settings.avatarDiscord || "") ? settings.avatarDiscord.trim() : "";
	if (state.conn !== "online") return;
	if (showResult) {
		pendingResult = (r) => {
			if (!r.ok) toast(`Photo de profil : ${r.error ?? "échec"}`);
			else if (src === "tidal" && !url) toast("Photo Tidal introuvable : importe une photo dans ⚙ (Photo de profil → Importer). Initiales affichées en attendant.", "info");
			else toast("Photo de profil mise à jour", "info");
		};
	}
	const tName = await tidalName();
	log(tName ? `Pseudo Tidal : ${tName}` : "Pseudo Tidal introuvable");
	send({ type: "avatar", url, tidalName: tName });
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
