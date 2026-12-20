import { ReactiveStore } from "@luna/core";

export const DEFAULT_SERVER = "tidalsync.onrender.com";

export const settings = await ReactiveStore.getPluginStorage("TidalSync", {
	serverUrl: DEFAULT_SERVER,
	name: "",
	room: "",
	password: "",
	lastCode: "",
	lastPassword: "",
	recent: [] as { code: string; name: string }[],
	autoJoin: true,
	seekLatencyMs: 250,
	showFloatingButton: true,
	autoFollow: true,
	discordWebhook: "",
	discordAutoPost: false,
	lastSnapshot: null as any,
});
if (!settings.serverUrl) settings.serverUrl = DEFAULT_SERVER;
