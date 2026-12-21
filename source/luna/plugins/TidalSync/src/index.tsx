import * as lib from "@luna/lib";
import { ContextMenu, Playlist, StyleTag, redux, safeTimeout } from "@luna/lib";
import { LunaButtonSetting, LunaNumberSetting, LunaSettings, LunaSwitchSetting, Page } from "@luna/ui";
import React from "react";

import styles from "file://styles.css?minify";

import { isJoined, joinRoom, send } from "./connection";
import { trace, unloads } from "./index.safe";
import { TidalSyncPage } from "./Page";
import { settings, stopSettingsBackup } from "./settings";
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
	nextButton.text = count > 1 ? `TidalSync : lire ces ${count} morceaux juste après` : "TidalSync : lire juste après";
	nextButton.onClick(run("addNext", nextButton));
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
		</LunaSettings>
	);
};

void update;
