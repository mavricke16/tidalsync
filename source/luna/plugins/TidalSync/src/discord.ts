import { send } from "./connection";
import { settings } from "./settings";
import { currentItem, state, toast } from "./store";

// Publication dans un salon Discord via un webhook (créé par l'utilisateur dans les réglages du salon).
// Le message est construit et envoyé par le serveur TidalSync (format « composants », nouvelles tentatives,
// anti-doublon). Si le serveur est injoignable, le plugin publie lui-même une version simple.
export const isWebhook = (url: string) => /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(url.trim());

// Couleur de la pochette en cours (mise à jour par la page), pour la barre du message
let accentHex = "";
export function setDiscordAccent(rgb: string | undefined) {
	const m = rgb?.match(/(\d+)\D+(\d+)\D+(\d+)/);
	accentHex = m ? "#" + [m[1], m[2], m[3]].map((n) => Math.min(255, Number(n)).toString(16).padStart(2, "0")).join("") : "";
	// Le serveur s'en sert pour la couleur des messages « En écoute » qu'il publie lui-même
	const uid = currentItem()?.uid;
	if (accentHex && uid) send({ type: "discordAccent", uid, accent: accentHex });
}

type Result = { ok: boolean; error?: string; skipped?: boolean };
const pending = new Map<string, (r: Result) => void>();
let seq = 0;
// Réponse du serveur (appelé par connection.ts)
export function onDiscordResult(m: { id?: string } & Result) {
	const done = m.id ? pending.get(m.id) : undefined;
	if (done) {
		pending.delete(m.id!);
		done(m);
	}
}

function viaServer(kind: "now" | "invite"): Promise<Result> {
	const webhook = settings.discordWebhook?.trim();
	if (!webhook || !isWebhook(webhook)) return Promise.resolve({ ok: false, error: "Lien de webhook manquant ou invalide" });
	if (state.conn !== "online") return directPost(kind, webhook);
	const id = `d${Date.now()}-${++seq}`;
	return new Promise((resolve) => {
		const timer = setTimeout(() => {
			pending.delete(id);
			resolve({ ok: false, error: "Le serveur n'a pas répondu" });
		}, 45000);
		pending.set(id, (r) => {
			clearTimeout(timer);
			resolve(r);
		});
		send({ type: "discord", id, kind, webhook, accent: accentHex });
	});
}

// Secours, sans le serveur : embed simple (le résultat n'est pas vérifiable)
async function directPost(kind: "now" | "invite", webhook: string): Promise<Result> {
	const r = state.room;
	const it = currentItem();
	if (!r) return { ok: false, error: "Pas de salle" };
	const embed =
		kind === "invite"
			? { title: `🎧 ${r.name}`, description: `Viens écouter avec nous sur **TidalSync** !\n**Code : \`${r.code}\`**`, color: 0x33ffee }
			: { author: { name: `${r.name} · code ${r.code}` }, title: it?.title ?? "Morceau", description: `${it?.artist ?? ""}${it?.addedBy ? `\nAjouté par ${it.addedBy}` : ""}`, color: 0x33ffee };
	if (it?.cover) (embed as any).thumbnail = { url: it.cover };
	try {
		const form = new FormData();
		form.append("payload_json", JSON.stringify({ username: "TidalSync", embeds: [embed], allowed_mentions: { parse: [] } }));
		await fetch(webhook, { method: "POST", body: form, mode: "no-cors" });
		return { ok: true };
	} catch {
		return { ok: false, error: "Discord injoignable" };
	}
}

export async function shareInvite() {
	const res = await viaServer("invite");
	if (res.ok) toast("Invitation publiée sur Discord", "info");
	else toast(`Discord : ${res.error ?? "échec de l'envoi"}`);
	return res;
}

// « En écoute » automatique : seulement si le morceau joue encore 4 s après son lancement
// (pas de message pour un morceau passé tout de suite), une seule fois par morceau.
let lastPosted = "";
let timer: ReturnType<typeof setTimeout> | null = null;
let errorShownAt = 0;
export function postNowPlaying() {
	const it = currentItem();
	if (!state.room || !it || lastPosted === it.uid || timer) return;
	const uid = it.uid;
	timer = setTimeout(async () => {
		timer = null;
		const cur = currentItem();
		if (!state.room || cur?.uid !== uid || !state.room.playing) return; // passé ou en pause : on réessaiera au prochain état
		lastPosted = uid;
		const res = await viaServer("now");
		if (!res.ok) {
			lastPosted = "";
			if (Date.now() - errorShownAt > 60000) {
				errorShownAt = Date.now();
				toast(`Discord : ${res.error ?? "échec de l'envoi"}`);
			}
		}
	}, 4000);
}
