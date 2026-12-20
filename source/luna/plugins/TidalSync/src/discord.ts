import { settings } from "./settings";
import { currentItem, state } from "./store";

// Publication dans un salon Discord via un webhook (créé par l'utilisateur dans les réglages du salon).
export const isWebhook = (url: string) => /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(url.trim());

async function post(payload: object) {
	const url = settings.discordWebhook?.trim();
	if (!url || !isWebhook(url)) throw new Error("webhook manquant");
	// Envoi en multipart (accepté par Discord, et sans souci de CORS depuis Tidal)
	const form = new FormData();
	form.append("payload_json", JSON.stringify({ username: "TidalSync", ...payload }));
	await fetch(url, { method: "POST", body: form, mode: "no-cors" });
}

const ACCENT = 0x33ffee;

export async function shareInvite() {
	const r = state.room;
	if (!r) return;
	const it = currentItem();
	await post({
		embeds: [
			{
				title: `🎧 ${r.name}`,
				description:
					`Viens écouter avec nous sur **TidalSync** !\n\n**Code : \`${r.code}\`**${r.locked ? " (mot de passe à demander)" : ""}\n` +
					`${r.members.length} personne${r.members.length > 1 ? "s" : ""} : ${r.members.map((m) => m.name).join(", ")}\n\n` +
					`Dans Tidal : bouton **TidalSync** en bas à droite (ou Ctrl+Shift+Y) → « Rejoindre avec un code ».`,
				color: ACCENT,
				...(it ? { fields: [{ name: r.playing ? "En ce moment" : "En pause", value: `${it.title ?? "Morceau"}${it.artist ? " — " + it.artist : ""}` }] } : {}),
				...(it?.cover ? { thumbnail: { url: it.cover } } : {}),
			},
		],
	});
}

let lastPosted = "";
export async function postNowPlaying() {
	const r = state.room;
	const it = currentItem();
	if (!r || !it || lastPosted === it.uid) return;
	lastPosted = it.uid;
	await post({
		embeds: [
			{
				author: { name: `${r.name} · code ${r.code}` },
				title: it.title ?? "Morceau",
				description: `${it.artist ?? ""}${it.addedBy ? `\nAjouté par ${it.addedBy}` : ""}`,
				url: `https://tidal.com/browse/track/${it.id}`,
				color: ACCENT,
				...(it.cover ? { thumbnail: { url: it.cover } } : {}),
			},
		],
	});
}
