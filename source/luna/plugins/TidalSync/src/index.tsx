import * as lib from "@luna/lib";
import { ContextMenu, Playlist, StyleTag, redux, safeTimeout } from "@luna/lib";
import { LunaButtonSetting, LunaNumberSetting, LunaSettings, LunaSwitchSetting, Page } from "@luna/ui";
import React from "react";

import styles from "file://styles.css?minify";

import { isJoined, joinRoom, send } from "./connection";
import { trace, unloads } from "./index.safe";
import { TidalSyncPage } from "./Page";
import { settings, stopSettingsBackup, setUiScale } from "./settings";
unloads.add(stopSettingsBackup);
import { state, update } from "./store";
import { collectTracks } from "./sync";
import { removeNotify, setNotifyOpener } from "./notify";

export { unloads, errSignal } from "./index.safe";

new StyleTag("TidalSync", unloads, styles);

// ---- Page TidalSync dans Tidal ----
export const page = Page.register("TidalSync", unloads, <TidalSyncPage />);
const openPage = () => page.open();
setNotifyOpener(openPage);
unloads.add(removeNotify);

// Raccourci clavier Ctrl+Shift+Y (écouteur direct : marche sur toutes les versions de Luna)
const onKey = (e: KeyboardEvent) => {
	if (e.ctrlKey && e.shiftKey && !e.altKey && e.key.toLowerCase() === "y") {
		e.preventDefault();
		e.stopPropagation();
		openPage();
	}
	// Ctrl+Alt+= / Ctrl+Alt+− / Ctrl+Alt+0 : taille de l'interface TidalSync (seulement quand la page est ouverte)
	if (e.ctrlKey && e.altKey && !e.shiftKey && document.querySelector(".ts-root")) {
		const k = e.key;
		const d = k === "=" || k === "+" || e.code === "Equal" || e.code === "NumpadAdd" ? 10 : k === "-" || e.code === "Minus" || e.code === "NumpadSubtract" ? -10 : 0;
		if (d || k === "0" || e.code === "Digit0" || e.code === "Numpad0") {
			e.preventDefault();
			e.stopPropagation();
			setUiScale(d ? (settings.uiScale || 100) + d : 100);
		}
	}
};
window.addEventListener("keydown", onKey, true);
unloads.add(() => window.removeEventListener("keydown", onKey, true));
void lib;

// Entrée dans le menu du profil (là où se trouve « Luna Settings »)
try {
const profileButton = ContextMenu.addButton(unloads);
profileButton.text = "TidalSync";
profileButton.onClick(openPage);
ContextMenu.onOpen(unloads, async ({ event, contextMenu }) => {
	if (event.type !== "USER_PROFILE") return;
	const elem = await profileButton.show(contextMenu);
	if (elem) elem.style.color = "#33ffee";
});
} catch (e) {
	trace.err.withContext("profileMenu")(e);
}

// ---- Clic droit sur un morceau / album / playlist ----
try {
const addButton = ContextMenu.addButton(unloads);
const nextButton = ContextMenu.addButton(unloads);
const nowButton = ContextMenu.addButton(unloads);
ContextMenu.onMediaItem(unloads, async ({ mediaCollection, contextMenu }) => {
	if (!state.room) return;
	const count = await mediaCollection.count();
	if (!count || !contextMenu.isConnected) return;
	const label = count > 1 ? `${count} morceaux` : "à la file";
	const run = (type: "add" | "addNext", button: typeof addButton) => async () => {
		button.text = "TidalSync : envoi…";
		try {
			const tracks = await collectTracks(mediaCollection as any);
			if (tracks.length) send({ type, tracks });
		} catch (e) {
			trace.err.withContext("contextMenu")(e);
		}
		redux.actions["contextMenu/CLOSE"]();
	};
	addButton.text = `TidalSync : ajouter ${label}`;
	addButton.onClick(run("add", addButton));
	nowButton.text = count > 1 ? `TidalSync : jouer maintenant (${count} morceaux)` : "TidalSync : jouer maintenant";
	nowButton.onClick(async () => {
		nowButton.text = "TidalSync : envoi…";
		try {
			const tracks = await collectTracks(mediaCollection as any);
			if (tracks.length) send({ type: "playNow", track: tracks[0], pos: 0, playing: true, ...(tracks.length > 1 ? { rest: tracks.slice(1, 101) } : {}) });
		} catch (e) {
			trace.err.withContext("contextMenu")(e);
		}
		redux.actions["contextMenu/CLOSE"]();
	});
	nextButton.text = count > 1 ? `TidalSync : lire ces ${count} morceaux juste après` : "TidalSync : lire juste après";
	nextButton.onClick(run("addNext", nextButton));
	await nowButton.show(contextMenu);
	await addButton.show(contextMenu);
	if (!(mediaCollection instanceof Playlist) || count <= 50) await nextButton.show(contextMenu);
});
} catch (e) {
	trace.err.withContext("contextMenu")(e);
}

// ---- Petit bouton flottant avec l'état de synchro ----
const floatEl = document.createElement("div");
floatEl.id = "ts-float";
floatEl.title = "Ouvrir TidalSync (Ctrl+Shift+Y)";
floatEl.onclick = openPage;

// ---- Onglet « TidalSync » dans la barre de l'accueil (Pour vous · Sélection de l'équipe · Importations) ----
const AFTER_LABELS = ["importations", "uploads", "imports", "mes importations"];
const BAR_LABELS = ["pour vous", "for you", "sélection de l'équipe", "selection de l'equipe", "staff picks", "editor's picks"];
const txt = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase();
function injectHomeTab() {
	if (document.querySelector("[data-ts-hometab]")) return;
	const candidates = document.querySelectorAll<HTMLElement>("a, button, [role='tab'], li");
	for (const el of candidates) {
		if (!AFTER_LABELS.includes(txt(el)) || el.closest("#ts-root, .ts-root")) continue;
		// Remonte jusqu'à l'onglet entier : celui dont le parent contient aussi « Pour vous »
		let item: HTMLElement | null = el;
		for (let i = 0; i < 4 && item; i++) {
			const parent: HTMLElement | null = item.parentElement;
			if (parent && [...parent.children].some((c) => c !== item && BAR_LABELS.includes(txt(c)))) break;
			item = parent;
		}
		if (!item?.parentElement) continue;
		const tab = item.cloneNode(true) as HTMLElement;
		tab.setAttribute("data-ts-hometab", "");
		for (const n of [tab, ...tab.querySelectorAll<HTMLElement>("*")]) {
			n.removeAttribute("href");
			n.removeAttribute("id");
			n.removeAttribute("aria-current");
			if (n.hasAttribute("aria-selected")) n.setAttribute("aria-selected", "false");
			for (const k of [...n.classList]) if (/active|selected|current/i.test(k)) n.classList.remove(k);
		}
		// Remplace le texte « Importations » par « TidalSync »
		const walker = document.createTreeWalker(tab, NodeFilter.SHOW_TEXT);
		let done = false;
		for (let t = walker.nextNode(); t; t = walker.nextNode()) {
			if (!done && AFTER_LABELS.includes((t.textContent ?? "").trim().toLowerCase())) {
				t.textContent = "TidalSync";
				done = true;
			}
		}
		if (!done) tab.textContent = "TidalSync";
		tab.style.cursor = "pointer";
		tab.title = "Ouvrir TidalSync (Ctrl+Shift+Y)";
		const open = (e: Event) => {
			e.preventDefault();
			e.stopPropagation();
			openPage();
		};
		tab.addEventListener("click", open, true);
		tab.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && open(e));
		if (!tab.hasAttribute("tabindex") && tab.tagName !== "A" && tab.tagName !== "BUTTON") tab.tabIndex = 0;
		item.after(tab);
		return;
	}
}
let tabTimer: ReturnType<typeof setTimeout> | null = null;
const tabObserver = new MutationObserver(() => {
	if (tabTimer) return;
	tabTimer = setTimeout(() => {
		tabTimer = null;
		try {
			injectHomeTab();
		} catch {}
	}, 600);
});
tabObserver.observe(document.body, { childList: true, subtree: true });
try {
	injectHomeTab();
} catch {}
unloads.add(() => {
	tabObserver.disconnect();
	if (tabTimer) clearTimeout(tabTimer);
	document.querySelectorAll("[data-ts-hometab]").forEach((n) => n.remove());
});
unloads.add(() => floatEl.remove());
const renderFloat = () => {
	if (!settings.showFloatingButton) return floatEl.remove();
	if (!floatEl.isConnected) (document.body ?? document.documentElement).appendChild(floatEl);
	const dot = !state.room ? state.conn : state.sync;
	const text = !state.room ? (state.conn === "reconnecting" ? "reconnexion…" : "") : `${state.room.name} · ${state.room.members.length} 👥`;
	floatEl.innerHTML = `<span class="ts-dot ts-${dot}"></span><span><span class="ts-float-logo">TidalSync</span></span><span></span>`;
	(floatEl.lastChild as HTMLElement).textContent = text ? "· " + text : "";
};
let lastFloat = "";
const floatTimer = setInterval(() => {
	const key = `${settings.showFloatingButton}${state.conn}${state.sync}${state.room?.name}${state.room?.members.length}`;
	if (key !== lastFloat || !floatEl.isConnected) {
		lastFloat = key;
		renderFloat();
	}
}, 500);
unloads.add(() => clearInterval(floatTimer));

// ---- Reconnexion automatique à la dernière salle ----
if (settings.autoJoin && settings.lastCode) {
	safeTimeout(unloads, () => !isJoined() && joinRoom(settings.name, settings.lastCode, settings.lastPassword), 1500);
}

// ---- Réglages dans Luna Settings ----
export const Settings = () => {
	const [autoJoin, setAutoJoin] = React.useState(settings.autoJoin);
	const [floatBtn, setFloatBtn] = React.useState(settings.showFloatingButton);
	const [latency, setLatency] = React.useState(settings.seekLatencyMs);
	const [uiScale, setScale] = React.useState(settings.uiScale || 100);
	return (
		<LunaSettings>
			<LunaButtonSetting title="Ouvrir TidalSync" desc="Raccourci : Ctrl+Shift+Y, ou menu de ton profil → TidalSync" onClick={openPage}>
				Ouvrir
			</LunaButtonSetting>
			<LunaSwitchSetting
				title="Rejoindre automatiquement la dernière salle"
				desc="Au démarrage de Tidal"
				checked={autoJoin}
				onChange={(_: unknown, v: boolean) => setAutoJoin((settings.autoJoin = v))}
			/>
			<LunaSwitchSetting
				title="Bouton flottant"
				desc="Affiche l'état de la synchro en bas à droite"
				checked={floatBtn}
				onChange={(_: unknown, v: boolean) => setFloatBtn((settings.showFloatingButton = v))}
			/>
			<LunaNumberSetting
				title="Compensation de latence (ms)"
				desc="Augmente si tu es toujours un peu en retard sur les autres, baisse si tu es en avance (défaut 250)"
				value={latency}
				min={0}
				max={2000}
				onNumber={(n: number) => setLatency((settings.seekLatencyMs = n))}
			/>
			<LunaNumberSetting
				title="Taille de l'interface (%)"
				desc="Agrandit ou réduit la page TidalSync, en plus de l'adaptation automatique à ton écran (défaut 100). Raccourcis : Ctrl+Alt+= et Ctrl+Alt+−"
				value={uiScale}
				min={60}
				max={160}
				onNumber={(n: number) => {
					setUiScale(n);
					setScale(settings.uiScale);
				}}
			/>
		</LunaSettings>
	);
};

void update;
