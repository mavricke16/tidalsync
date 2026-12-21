import React from "react";

import { copyInvite, copyText, createRoom, joinRoom, leave, refreshRooms, send, sendReport, tidalProfileName } from "./connection";
import { DEFAULT_SERVER, settings, setUiScale, UI_SCALE_EVENT, setCoverTitleStyle, TITLE_STYLE_EVENT } from "./settings";
import {
	ask,
	canAdd,
	canControl,
	closeConfirm,
	colorFor,
	currentItem,
	expectedPos,
	initials,
	isHost,
	mentionsMe,
	state,
	toast,
	update,
	updateLobby,
	useStore,
	type Item,
	type Member,
	type RoomSummary,
} from "./store";
import { isWebhook, setDiscordAccent, shareInvite } from "./discord";
import { coverLook, loadTitleFont, type CoverLook } from "./coverStyle";
import { AVATAR_EVENT, fileToAvatar, isDiscordImage, memberAvatarSrc, sendMyAvatar, setAvatarSource, tidalProfilePicture, type AvatarSource } from "./avatar";
import { addCurrent, addFromLink, resync } from "./sync";
import { addFavorite, saveAsPlaylist } from "./tidalActions";

// ---------- Petits utilitaires ----------
const fmt = (ms?: number) => {
	const s = Math.max(0, (ms || 0) / 1000);
	return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};
const STATUS: Record<string, string> = { synced: "Synchro", syncing: "Synchronisation…", noTidal: "Tidal non détecté", connecting: "Connexion…", idle: "En attente" };
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const useTick = (ms: number) => {
	const [, f] = React.useReducer((x: number) => x + 1, 0);
	React.useEffect(() => {
		const i = setInterval(f, ms);
		return () => clearInterval(i);
	}, [ms]);
};

// Couleur dominante de la pochette (pour teinter la page)
const accentCache = new Map<string, string>();
function useAccent(src?: string | null) {
	const [c, setC] = React.useState<string | null>(src ? accentCache.get(src) ?? null : null);
	React.useEffect(() => {
		if (!src) return setC(null);
		if (accentCache.has(src)) return setC(accentCache.get(src)!);
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => {
			try {
				const cv = document.createElement("canvas");
				cv.width = cv.height = 24;
				const g = cv.getContext("2d")!;
				g.drawImage(img, 0, 0, 24, 24);
				const d = g.getImageData(0, 0, 24, 24).data;
				let best = { s: -1, r: 51, g: 255, b: 238 };
				for (let i = 0; i < d.length; i += 4) {
					const r = d[i], gg = d[i + 1], b = d[i + 2];
					const max = Math.max(r, gg, b), min = Math.min(r, gg, b);
					const sat = max ? (max - min) / max : 0;
					const score = sat * (max / 255) * (max > 60 ? 1 : 0.2);
					if (score > best.s) best = { s: score, r, g: gg, b };
				}
				// On éclaircit pour rester lisible sur fond sombre
				const k = Math.max(1, 170 / Math.max(1, best.r, best.g, best.b));
				const col = `rgb(${Math.min(255, best.r * k) | 0}, ${Math.min(255, best.g * k) | 0}, ${Math.min(255, best.b * k) | 0})`;
				accentCache.set(src, col);
				setC(col);
			} catch {
				setC(null);
			}
		};
		img.onerror = () => setC(null);
		img.src = src;
	}, [src]);
	return c;
}

// Avatar : photo du membre (Tidal, importée ou Discord) si elle existe, sinon ses initiales
const Avatar = ({ id, name, size = 30 }: { id?: string; name?: string; size?: number }) => {
	const st = useStore();
	const m = id ? st.room?.members.find((x) => x.id === id) : undefined;
	const ver = m?.avatar;
	const code = st.room?.code;
	const [src, setSrc] = React.useState<string | null>(null);
	React.useEffect(() => {
		let alive = true;
		setSrc(null);
		if (ver && code && id) memberAvatarSrc(code, id, ver).then((u) => alive && setSrc(u));
		return () => {
			alive = false;
		};
	}, [ver, code, id]);
	return (
		<span className={cx("ts-avatar", src && "ts-avatar-img")} style={{ width: size, height: size, fontSize: Math.round(size * 0.4), background: src ? undefined : colorFor(id || name) }} title={name}>
			{src ? <img src={src} alt="" draggable={false} /> : initials(name)}
		</span>
	);
};
const Dot = ({ s }: { s: string }) => <span className={`ts-dot ts-${s}`} />;
const Thumb = ({ src, size = 44, playing }: { src?: string | null; size?: number; playing?: boolean }) => (
	<div className="ts-th" style={{ width: size, height: size, backgroundImage: src ? `url("${src}")` : undefined }}>
		{!src && "♪"}
		{playing && (
			<span className="ts-eq">
				<i />
				<i />
				<i />
			</span>
		)}
	</div>
);
// Icônes (traits fins, couleur du texte)
const svg = (d: React.ReactNode, size = 18, fill = false) => (
	<svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
		{d}
	</svg>
);
const Ic = {
	prev: (s = 22) => svg(<path d="M6 5h2v14H6zM20 5v14L9 12z" />, s, true),
	next: (s = 22) => svg(<path d="M16 5h2v14h-2zM4 5v14l11-7z" />, s, true),
	play: (s = 26) => svg(<path d="M7 4.5v15l13-7.5z" />, s, true),
	pause: (s = 26) => svg(<path d="M6 4h4v16H6zM14 4h4v16h-4z" />, s, true),
	gear: (s = 18) => svg(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>, s),
	copy: (s = 14) => svg(<><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></>, s),
	grip: (s = 14) => svg(<><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></>, s, true),
	check: (s = 16) => svg(<path d="M20 6 9 17l-5-5" />, s),
	load: (s = 16) => svg(<path d="M21 12a9 9 0 1 1-6.2-8.6" />, s),
	start: (s = 16) => svg(<path d="M5 3l14 9-14 9V3z" />, s),
	wait: (s = 16) => svg(<><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>, s),
	warn: (s = 16) => svg(<><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></>, s),
	sync: (s = 16) => svg(<><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" /><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" /><path d="M21 3v5h-5M3 21v-5h5" /></>, s),
	more: (s = 14) => svg(<><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></>, s, true),
};

// Pastille de synchro : icône + couleur + texte clair selon ce que fait ton Tidal
function syncView(st: ReturnType<typeof useStore>): { kind: "ok" | "load" | "start" | "wait" | "err"; label: string } {
	if (st.conn !== "online") return { kind: st.conn === "connecting" || st.conn === "reconnecting" ? "load" : "err", label: st.connMsg || (st.conn === "connecting" ? "Connexion…" : "Hors ligne") };
	const m = st.syncMsg || "";
	if (st.sync === "error" || st.sync === "noTidal") return { kind: "err", label: st.sync === "noTidal" ? "Tidal non détecté" : "Lecture impossible" };
	if (/^En attente des autres/.test(m)) return { kind: "wait", label: m.replace("En attente des autres", "En attente").replace(/\((\d+)\/(\d+)\)…/, "· $1/$2 prêts") };
	if (/^Départ/.test(m)) return { kind: "start", label: "Départ…" };
	if (st.sync === "synced") {
		const e = m.match(/^Écart (-?[\d.]+) s/);
		if (e) return { kind: "ok", label: `Synchronisé · ${Math.abs(Number(e[1])).toFixed(1).replace(".", ",")} s` };
		return { kind: "ok", label: m || "Synchronisé" };
	}
	return { kind: "load", label: m || "Synchronisation…" };
}
function SyncPill() {
	const st = useStore();
	const v = syncView(st);
	const icon = { ok: Ic.check(15), load: Ic.load(15), start: Ic.start(15), wait: Ic.wait(15), err: Ic.warn(15) }[v.kind];
	return (
		<span className={cx("ts-syncpill", `ts-sp-${v.kind}`)} role="status" title={st.syncMsg || ""}>
			<span className={cx("ts-sp-icon", v.kind === "load" && "ts-spin")}>{icon}</span>
			{v.label}
		</span>
	);
}

const I = { plus: "＋", lock: "🔒", globe: "🌐", gear: "⚙", copy: "⧉", prev: "⏮", next: "⏭", sync: "⟳", shuffle: "⤨", crown: "👑" };

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
	React.useEffect(() => {
		const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", k);
		return () => window.removeEventListener("keydown", k);
	}, [onClose]);
	return (
		<div className="ts-modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
			<div className="ts-modal">
				<div className="ts-modal-head">
					<h3>{title}</h3>
					<button className="ts-icon" onClick={onClose}>
						✕
					</button>
				</div>
				{children}
			</div>
		</div>
	);
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
	return (
		<div className="ts-seg">
			{options.map(([v, label]) => (
				<button key={v} className={cx(v === value && "ts-on")} onClick={() => onChange(v)}>
					{label}
				</button>
			))}
		</div>
	);
}

// ---------- Accueil : créer / rejoindre ----------
function Lobby() {
	const st = useStore();
	const lb = st.lobby;
	const [name, setName] = React.useState(settings.name || tidalProfileName());
	const [roomName, setRoomName] = React.useState("");
	const [isPublic, setPublic] = React.useState(true);
	const [pw, setPw] = React.useState("");
	const [code, setCode] = React.useState("");
	const [joinPw, setJoinPw] = React.useState("");
	const [server, setServer] = React.useState(settings.serverUrl || DEFAULT_SERVER);
	const [err, setErr] = React.useState("");
	const [recent, setRecent] = React.useState(settings.recent || []);
	const removeRecent = (code?: string) => {
		const next = code ? recent.filter((r) => r.code !== code) : [];
		settings.recent = next;
		if (!code || settings.lastCode === code) {
			settings.lastCode = "";
			settings.lastPassword = "";
		}
		setRecent(next);
	};

	React.useEffect(() => {
		refreshRooms();
		const i = setInterval(refreshRooms, 6000);
		return () => clearInterval(i);
	}, []);

	const busy = !!lb.pending || st.conn === "connecting";
	const needName = () => {
		if (!name.trim()) {
			setErr("Choisis un pseudo.");
			return true;
		}
		setErr("");
		return false;
	};
	const doCreate = () => !needName() && createRoom(name, roomName || `Salle de ${name.trim()}`, isPublic, pw);
	const doJoin = (c: string, p = "") => !needName() && c.trim() && joinRoom(name, c, p);
	const saveServer = () => {
		settings.serverUrl = server.trim() || DEFAULT_SERVER;
		refreshRooms();
	};

	return (
		<div className="ts-lobby">
			<div className="ts-hero-title">
				<div className="ts-logo-big">
					Tidal<span>Sync</span>
				</div>
				<p>Écoutez la même musique, au même moment. Chacun avec son Tidal.</p>
			</div>

			<div className="ts-namebar">
				<Avatar id={name} name={name || "?"} size={40} />
				<div style={{ flex: 1 }}>
					<label>Ton pseudo</label>
					<input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="Comment les autres te voient" />
				</div>
			</div>

			<div className="ts-lobby-grid">
				<div className="ts-card ts-action">
					<div className="ts-action-icon">{I.plus}</div>
					<h2>Créer une salle</h2>
					<input value={roomName} onChange={(e) => setRoomName(e.target.value)} maxLength={40} placeholder={`Salle de ${name.trim() || "…"}`} />
					<Segmented
						value={isPublic ? "pub" : "priv"}
						options={[
							["pub", `${I.globe} Publique`],
							["priv", `${I.lock} Privée`],
						]}
						onChange={(v) => setPublic(v === "pub")}
					/>
					<div className="ts-hint">{isPublic ? "Visible dans la liste ci-dessous." : "Invisible : on la rejoint seulement avec le code."}</div>
					<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} maxLength={64} placeholder="Mot de passe (facultatif)" />
					<button className="ts-primary ts-block" onClick={doCreate} disabled={busy}>
						{lb.pending === "create" ? "Création…" : "Créer et obtenir le code"}
					</button>
				</div>

				<div className="ts-card ts-action">
					<div className="ts-action-icon">#</div>
					<h2>Rejoindre avec un code</h2>
					<input
						className="ts-code-input"
						value={code}
						onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8))}
						onKeyDown={(e) => e.key === "Enter" && doJoin(code)}
						placeholder="K7P2"
						spellCheck={false}
					/>
					<div className="ts-hint">Le code à 4 caractères que ton ami t'a envoyé.</div>
					<button className="ts-primary ts-block" onClick={() => doJoin(code)} disabled={busy || code.length < 3}>
						{lb.pending === "join" ? "Connexion…" : "Rejoindre"}
					</button>
					{!!recent.length && (
						<div className="ts-recent">
							<span className="ts-hint">Récentes :</span>
							{recent.map((r) => (
								<span key={r.code} className="ts-chip-wrap">
									<button className="ts-chip" onClick={() => doJoin(r.code, r.code === settings.lastCode ? settings.lastPassword : "")} title={`Rejoindre ${r.name} (${r.code})`}>
										{r.name} <b>{r.code}</b>
									</button>
									<button className="ts-chip-x" onClick={() => removeRecent(r.code)} title="Retirer de la liste">
										✕
									</button>
								</span>
							))}
							{recent.length > 1 && (
								<button className="ts-link" onClick={() => removeRecent()}>
									Tout effacer
								</button>
							)}
						</div>
					)}
				</div>
			</div>

			{(err || st.conn === "error") && <div className="ts-banner ts-bad">{err || st.connMsg}</div>}
			{st.conn === "connecting" && <div className="ts-banner ts-warn">Connexion au serveur… (jusqu'à une minute s'il se réveille)</div>}

			<div className="ts-card">
				<div className="ts-row" style={{ marginBottom: 10 }}>
					<h2 style={{ margin: 0, flex: 1 }}>Salles ouvertes</h2>
					<button className="ts-icon" onClick={refreshRooms} title="Actualiser">
						<span className={cx(lb.loading && "ts-spin")}>{I.sync}</span>
					</button>
				</div>
				{lb.error && <div className="ts-hint ts-warn-text">{lb.error}</div>}
				{!lb.error && !lb.rooms.length && <div className="ts-empty">Aucune salle publique pour l'instant. Crée la première !</div>}
				<div className="ts-roomlist">
					{lb.rooms.map((r: RoomSummary) => (
						<div className="ts-roomrow" key={r.code} onClick={() => doJoin(r.code)}>
							<Thumb src={r.nowPlaying?.cover} size={48} playing={r.playing} />
							<div className="ts-meta">
								<div className="ts-t1">
									{r.name} {r.locked && <span title="Mot de passe">{I.lock}</span>}
								</div>
								<div className="ts-t2">{r.nowPlaying?.title ? `${r.playing ? "▶" : "❚❚"} ${r.nowPlaying.title}${r.nowPlaying.artist ? " — " + r.nowPlaying.artist : ""}` : "En attente de musique"}</div>
							</div>
							<div className="ts-stack" title={r.names.join(", ")}>
								{r.names.slice(0, 4).map((n, i) => (
									<Avatar key={n + i} id={n} name={n} size={24} />
								))}
								<span className="ts-count">{r.members}</span>
							</div>
							<button className="ts-ghost">Rejoindre</button>
						</div>
					))}
				</div>
			</div>

			<details className="ts-advanced">
				<summary>Avancé</summary>
				<label>Serveur</label>
				<div className="ts-row">
					<input value={server} onChange={(e) => setServer(e.target.value)} placeholder={DEFAULT_SERVER} />
					<button onClick={saveServer}>Utiliser</button>
				</div>
			</details>

			{lb.passwordFor && (
				<Modal title={`Salle ${lb.passwordFor} : mot de passe`} onClose={() => updateLobby({ passwordFor: "", error: "" })}>
					<input type="password" autoFocus value={joinPw} onChange={(e) => setJoinPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doJoin(lb.passwordFor, joinPw)} placeholder="Mot de passe" />
					{lb.error && <div className="ts-hint ts-bad-text">{lb.error}</div>}
					<button className="ts-primary ts-block" style={{ marginTop: 12 }} onClick={() => doJoin(lb.passwordFor, joinPw)}>
						Entrer
					</button>
				</Modal>
			)}
		</div>
	);
}

// ---------- Salle ----------
function Progress({ dur }: { dur: number }) {
	useTick(250);
	const p = Math.max(0, Math.min(expectedPos(), dur || Infinity));
	const ctrl = canControl();
	const pct = dur ? (p / dur) * 100 : 0;
	return (
		<div className="ts-progress">
			<div
				className={cx("ts-bar", !ctrl && "ts-locked")}
				role="slider"
				aria-label="Position dans le morceau"
				aria-valuemin={0}
				aria-valuemax={Math.round(dur / 1000)}
				aria-valuenow={Math.round(p / 1000)}
				onClick={(e) => {
					if (!ctrl || !dur) return;
					const r = e.currentTarget.getBoundingClientRect();
					send({ type: "seek", pos: ((e.clientX - r.left) / r.width) * dur });
				}}
			>
				<div className="ts-barfill" style={{ width: `${pct}%` }} />
				{dur > 0 && <div className="ts-barknob" style={{ left: `${pct}%` }} />}
			</div>
			<div className="ts-times">
				<span>{fmt(p)}</span>
				<span>{dur ? `-${fmt(dur - p)}` : ""}</span>
			</div>
		</div>
	);
}

function Reactions() {
	const st = useStore();
	useTick(500);
	const live = st.reactions.filter((r) => Date.now() - r.t < 2600);
	return (
		<div className="ts-react-layer">
			{live.map((r) => (
				<span key={r.id} className="ts-float" style={{ left: `${r.x}%` }}>
					<span className="ts-float-emoji">{r.emoji}</span>
					<span className="ts-float-name">{r.from}</span>
				</span>
			))}
		</div>
	);
}

const liked = new Set<string>();
function LikeButton({ trackId }: { trackId: string }) {
	const [on, setOn] = React.useState(liked.has(trackId));
	const [busy, setBusy] = React.useState(false);
	React.useEffect(() => setOn(liked.has(trackId)), [trackId]);
	return (
		<button
			className={cx("ts-like", on && "ts-liked")}
			disabled={busy || on}
			title={on ? "Dans tes favoris Tidal" : "Coup de cœur : ajouter à tes favoris Tidal"}
			onClick={async () => {
				setBusy(true);
				try {
					await addFavorite(trackId);
					liked.add(trackId);
					setOn(true);
					toast("Ajouté à tes favoris Tidal ❤", "info");
				} catch {
					toast("Impossible d'ajouter aux favoris pour l'instant.");
				}
				setBusy(false);
			}}
		>
			{on ? "♥" : "♡"}
		</button>
	);
}

// Style du titre selon la pochette (désactivable dans ⚙)
function useCoverLook(src?: string | null) {
	const [on, setOn] = React.useState(settings.coverTitleStyle !== false);
	const [look, setLook] = React.useState<CoverLook | null>(null);
	const [fontReady, setFontReady] = React.useState(false);
	React.useEffect(() => {
		const f = () => setOn(settings.coverTitleStyle !== false);
		window.addEventListener(TITLE_STYLE_EVENT, f);
		return () => window.removeEventListener(TITLE_STYLE_EVENT, f);
	}, []);
	React.useEffect(() => {
		let alive = true;
		setLook(null);
		setFontReady(false);
		if (!on || !src) return;
		coverLook(src).then((l) => {
			if (!alive || !l) return;
			setLook(l);
			loadTitleFont(l.style).then(() => alive && setFontReady(true));
		});
		return () => {
			alive = false;
		};
	}, [src, on]);
	return on ? look && { ...look, fontReady } : null;
}

function NowPlaying() {
	const st = useStore();
	const r = st.room!;
	const it = currentItem();
	const ctrl = canControl();
	const dur = it?.duration || (st.local?.trackId === it?.id ? st.local?.duration : 0) || 0;
	const look = useCoverLook(it?.cover);
	const titleStyle = look
		? ({ "--ts-t1": look.colors[0] ?? "#fff", "--ts-t2": look.colors[1] ?? look.colors[0] ?? "#fff", "--ts-t3": look.colors[2] ?? look.colors[1] ?? look.colors[0] ?? "#fff", "--ts-glow2": look.glow } as React.CSSProperties)
		: undefined;
	return (
		<div className="ts-np">
			<div className="ts-np-top">
				<div className="ts-np-cover-wrap">
					<div className="ts-np-cover" role="img" aria-label={it?.title ? `Pochette de ${it.title}` : "Pochette"} style={{ backgroundImage: it?.cover ? `url("${it.cover}")` : undefined }}>
						{!it?.cover && <span>♪</span>}
					</div>
					<Reactions />
				</div>
				<div className="ts-np-right">
					<div className="ts-np-label">
						{r.playing && it && (
							<span className="ts-np-eq" aria-hidden="true">
								<i />
								<i />
								<i />
							</span>
						)}
						{r.playing ? "En lecture" : it ? "En pause" : ""}
						{it?.upload && <span className="ts-tag ts-tag-upload">upload</span>}
					</div>
					<div className={cx("ts-np-title", look && `ts-tt ts-tt-${look.style}`, look?.fontReady && "ts-tt-ready")} style={titleStyle} data-title-style={look?.style}>{it ? it.title || `Morceau ${it.id}` : r.ended ? "File terminée" : "Rien en cours"}</div>
					<div className="ts-np-artist">{it ? it.artist || "" : "Clic droit sur un titre dans Tidal → « TidalSync : ajouter »"}</div>
					{it && (
						<div className="ts-np-by">
							{it.addedBy && (
								<>
									<Avatar id={it.addedById} name={it.addedBy} size={24} /> ajouté par <b>{it.addedBy}</b>
								</>
							)}
							<LikeButton trackId={it.id} />
						</div>
					)}
				</div>
			</div>
			<Progress dur={dur} />
			<div className="ts-controls">
				<button className="ts-ctl" disabled={!ctrl} onClick={() => send({ type: "prev" })} aria-label="Précédent" title="Précédent">
					{Ic.prev()}
				</button>
				<button className="ts-big" disabled={!ctrl} onClick={() => send({ type: r.playing ? "pause" : "play" })} aria-label={r.playing ? "Pause" : "Lecture"} title="Lecture / pause">
					{r.playing ? Ic.pause() : Ic.play()}
				</button>
				<button className="ts-ctl" disabled={!ctrl} onClick={() => send({ type: "next" })} aria-label="Suivant" title="Suivant">
					{Ic.next()}
				</button>
				<span className="ts-ctl-sep" />
				<button className="ts-ghost ts-pillbtn" disabled={!it} onClick={() => send({ type: "voteSkip" })}>
					Voter pour passer · {r.skipVotes}/{r.skipNeeded}
				</button>
				<button className="ts-ghost ts-pillbtn" onClick={resync} title="Relance le morceau de la salle et se recale">
					{Ic.sync(15)} Me resynchroniser
				</button>
			</div>
			<div className="ts-reactbar" aria-label="Réactions">
				{st.reactionList.map((e) => (
					<button key={e} className="ts-react-btn" aria-label={`Réagir ${e}`} onClick={() => send({ type: "react", emoji: e })}>
						{e}
					</button>
				))}
			</div>
		</div>
	);
}

function AddBar() {
	const st = useStore();
	const [v, setV] = React.useState("");
	const go = () => {
		const t = v.trim();
		if (!t) return;
		if (/tidal\.com|^(track|album|playlist|mix)\/|^\d+$/i.test(t)) {
			addFromLink(t);
			setV("");
		} else send({ type: "search", q: t });
	};
	if (!canAdd()) return <div className="ts-addbar ts-hint">Seul l'hôte ajoute des morceaux dans cette salle.</div>;
	return (
		<div className="ts-addbar">
			<input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} placeholder="Coller un lien Tidal (morceau, album, playlist)…" />
			<button className="ts-primary" onClick={go}>
				Ajouter
			</button>
			<button onClick={() => addCurrent()} disabled={!st.local?.trackId} title="Ajouter le morceau que tu écoutes dans Tidal">
				+ Ce que j'écoute
			</button>
		</div>
	);
}

// ---- Réordonner la file : glisser la poignée (sans le glisser-déposer du navigateur, intercepté par Tidal) ----
type DragState = { uid: string; from: number; target: number; after: boolean; y: number } | null;
const DragCtx = React.createContext<{ drag: DragState; start: (e: React.PointerEvent, uid: string, from: number) => void }>({ drag: null, start: () => {} });
function useQueueDrag() {
	const [drag, setDrag] = React.useState<DragState>(null);
	const ref = React.useRef<DragState>(null);
	ref.current = drag;
	const start = React.useCallback((e: React.PointerEvent, uid: string, from: number) => {
		if (e.button !== 0) return;
		e.preventDefault();
		e.stopPropagation();
		setDrag({ uid, from, target: from, after: false, y: e.clientY });
		document.body.classList.add("ts-dragging");
		const move = (ev: PointerEvent) => {
			const row = (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-qi]");
			const cur = ref.current;
			if (!cur) return;
			if (!row) return setDrag({ ...cur, y: ev.clientY });
			const rect = row.getBoundingClientRect();
			setDrag({ ...cur, target: Number(row.dataset.qi), after: ev.clientY > rect.top + rect.height / 2, y: ev.clientY });
		};
		const up = () => {
			window.removeEventListener("pointermove", move, true);
			window.removeEventListener("pointerup", up, true);
			window.removeEventListener("pointercancel", up, true);
			document.body.classList.remove("ts-dragging");
			const cur = ref.current;
			setDrag(null);
			if (!cur || (cur.target === cur.from)) return;
			const r = state.room;
			if (!r) return;
			// Position finale une fois le morceau retiré de sa place d'origine
			let to = cur.after ? (cur.from < cur.target ? cur.target : cur.target + 1) : cur.from < cur.target ? cur.target - 1 : cur.target;
			to = Math.max(r.current + 1, Math.min(r.queue.length - 1, to));
			if (to !== cur.from) send({ type: "move", uid: cur.uid, to });
		};
		window.addEventListener("pointermove", move, true);
		window.addEventListener("pointerup", up, true);
		window.addEventListener("pointercancel", up, true);
	}, []);
	return { drag, start };
}

function QueueRow({ q, i }: { q: Item; i: number }) {
	const st = useStore();
	const r = st.room!;
	const ctrl = canControl();
	const current = i === r.current && !r.ended;
	const mine = q.addedById === st.you;
	const { drag, start } = React.useContext(DragCtx);
	const dragging = drag?.uid === q.uid;
	const dropHere = drag && !dragging && drag.target === i && i > r.current ? (drag.after ? "ts-drop-after" : "ts-drop-before") : "";
	return (
		<div
			className={cx("ts-track", current && "ts-current", dragging && "ts-dragsrc", dropHere)}
			data-qi={i > r.current ? i : undefined}
			onDoubleClick={() => ctrl && send({ type: "playIndex", uid: q.uid })}
		>
			{ctrl && !current && (
				<button className="ts-grip" aria-label={`Déplacer ${q.title || "ce morceau"}`} title="Glisser pour déplacer" onPointerDown={(e) => start(e, q.uid, i)} onClick={(e) => e.preventDefault()}>
					{Ic.grip()}
				</button>
			)}
			<Thumb src={q.cover} size={44} playing={current && r.playing} />
			<div className="ts-meta">
				<div className="ts-t1">
					{q.title || `Morceau ${q.id}`} {q.upload && <span className="ts-tag ts-tag-upload" title="Morceau importé avec Tidal Upload">upload</span>}{" "}
					{q.pinned && r.settings.queueMode === "fair" && <span className="ts-tag">juste après</span>}
				</div>
				<div className="ts-t2">{q.artist || "…"}</div>
			</div>
			{!current && (
				<button className={cx("ts-vote", q.votes?.includes(st.you ?? "") && "ts-voted")} onClick={() => send({ type: "vote", uid: q.uid })} title="Voter pour faire remonter ce morceau">
					▲{q.votes?.length ? <span>{q.votes.length}</span> : null}
				</button>
			)}
			{q.addedById === "radio" ? <span className="ts-radio-dot" title="Ajouté par la radio">📻</span> : <Avatar id={q.addedById} name={q.addedBy} size={20} />}
			<span className="ts-dur">{q.duration ? fmt(q.duration) : ""}</span>
			<div className="ts-acts">
				{ctrl && !current && (
					<button className="ts-icon" title="Lire maintenant" onClick={() => send({ type: "playIndex", uid: q.uid })}>
						▶
					</button>
				)}
				{(ctrl || (mine && i > r.current)) && !current && (
					<button className="ts-icon" title="Retirer" onClick={() => send({ type: "remove", uid: q.uid })}>
						✕
					</button>
				)}
			</div>
		</div>
	);
}

function SavePlaylistModal({ onClose }: { onClose: () => void }) {
	const st = useStore();
	const r = st.room!;
	const ids = [...new Set([...r.history.map((h) => h.id), ...r.queue.map((q) => q.id)])];
	const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
	const [title, setTitle] = React.useState(`${r.name} · ${date}`);
	const [busy, setBusy] = React.useState(false);
	const save = async () => {
		setBusy(true);
		try {
			await saveAsPlaylist(title.trim() || r.name, ids, `Session TidalSync « ${r.name} » avec ${r.members.map((m) => m.name).join(", ")}`);
			toast(`Playlist « ${title} » créée dans ta collection Tidal (${ids.length} morceaux)`, "info");
			onClose();
		} catch {
			toast("Impossible de créer la playlist pour l'instant.");
			setBusy(false);
		}
	};
	return (
		<Modal title="Sauvegarder en playlist" onClose={onClose}>
			<div className="ts-hint" style={{ marginTop: 0 }}>
				Crée une playlist dans ta collection Tidal avec les {ids.length} morceaux de la session (déjà joués, en cours et à suivre).
			</div>
			<label>Nom de la playlist</label>
			<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} autoFocus />
			<button className="ts-primary ts-block" style={{ marginTop: 16 }} disabled={busy || !ids.length} onClick={save}>
				{busy ? "Création…" : "Créer la playlist"}
			</button>
		</Modal>
	);
}

function NowCard({ q }: { q: Item }) {
	const st = useStore();
	useTick(500);
	const dur = q.duration || 0;
	const p = Math.max(0, Math.min(expectedPos(), dur || Infinity));
	return (
		<div className="ts-nowcard">
			<div className="ts-row" style={{ gap: 12 }}>
				<Thumb src={q.cover} size={52} playing={st.room!.playing} />
				<div className="ts-meta">
					<div className="ts-t1 ts-nowcard-title">{q.title || `Morceau ${q.id}`}</div>
					<div className="ts-t2">{q.artist || "…"}</div>
				</div>
				<span className="ts-dur">{dur ? fmt(dur) : ""}</span>
			</div>
			<div className="ts-minibar">
				<div style={{ width: dur ? `${(p / dur) * 100}%` : 0 }} />
			</div>
		</div>
	);
}

function QueueTab() {
	const st = useStore();
	const r = st.room!;
	const ctrl = canControl();
	const [saving, setSaving] = React.useState(false);
	const played = r.queue.map((q, i) => ({ q, i })).filter(({ i }) => (r.ended ? i <= r.current : i < r.current));
	const cur = !r.ended && r.current >= 0 && r.queue[r.current] ? [{ q: r.queue[r.current], i: r.current }] : [];
	const next = r.queue.map((q, i) => ({ q, i })).filter(({ i }) => i > r.current);
	const dnd = useQueueDrag();
	return (
		<DragCtx.Provider value={dnd}>
		<div className="ts-tabbody">
			<div className="ts-row ts-qhead">
				<span className={cx("ts-badge", r.settings.queueMode === "fair" && "ts-badge-on")} title="Réglable par l'hôte">
					{r.settings.queueMode === "fair" ? "Chacun son tour" : "File normale"}
				</span>
				{r.settings.radio && (
					<span className="ts-badge ts-badge-on" title="Quand la file est vide, des morceaux similaires sont ajoutés">
						📻 Radio
					</span>
				)}
				<div style={{ flex: 1 }} />
				<button className="ts-icon" disabled={!r.queue.length && !r.history.length} onClick={() => setSaving(true)} title="Sauvegarder la session en playlist Tidal">
					💾
				</button>
				<button className="ts-icon" disabled={!ctrl || next.length < 2} onClick={() => send({ type: "shuffle" })} title="Mélanger la suite">
					{I.shuffle}
				</button>
				<button className="ts-icon" disabled={!ctrl || !next.length} onClick={async () => (await ask({ title: "Vider la file ?", message: `Les ${next.length} morceaux à suivre seront retirés. Le morceau en cours continue.`, ok: "Vider", danger: true, icon: "🗑" })) && send({ type: "clear" })} title="Vider la suite">
					🗑
				</button>
			</div>
			{st.results && (
				<div className="ts-results">
					<div className="ts-row">
						<span className="ts-section" style={{ flex: 1 }}>
							Résultats
						</span>
						<button className="ts-icon" onClick={() => update({ results: null })}>
							✕
						</button>
					</div>
					{st.results.error && <div className="ts-hint ts-warn-text">{st.results.error}</div>}
					{st.results.results?.map((t: any) => (
						<div className="ts-track" key={t.id}>
							<Thumb src={t.cover} size={34} />
							<div className="ts-meta">
								<div className="ts-t1">{t.title}</div>
								<div className="ts-t2">{t.artist}</div>
							</div>
							<button className="ts-icon" onClick={() => send({ type: "add", tracks: [t] })}>
								{I.plus}
							</button>
						</div>
					))}
				</div>
			)}
			<div className="ts-scroll">
				{cur.map(({ q }) => (
					<NowCard key={q.uid} q={q} />
				))}
				<div className="ts-section ts-section-row">
					<span>À suivre{next.length ? ` · ${next.length}` : ""}</span>
					{ctrl && next.length > 1 && <span className="ts-section-hint">glisse pour réordonner</span>}
				</div>
				{next.length ? next.map(({ q, i }) => <QueueRow key={q.uid} q={q} i={i} />) : <div className="ts-empty">Rien à suivre. Clic droit sur un morceau dans Tidal → « TidalSync : ajouter ».</div>}
				{played.length > 0 && (
					<details className="ts-played-block">
						<summary className="ts-section">Déjà joués · {played.length}</summary>
						{played
							.slice()
							.reverse()
							.map(({ q }) => (
								<div key={q.uid} className="ts-track ts-played">
									<Thumb src={q.cover} size={34} />
									<div className="ts-meta">
										<div className="ts-t1">{q.title || `Morceau ${q.id}`}</div>
										<div className="ts-t2">{q.artist}</div>
									</div>
									{canAdd() && (
										<button className="ts-icon" title="Remettre dans la file" onClick={() => send({ type: "add", tracks: [q] })}>
											{I.plus}
										</button>
									)}
									{ctrl && (
										<button className="ts-icon" title="Rejouer maintenant" onClick={() => send({ type: "playIndex", uid: q.uid })}>
											▶
										</button>
									)}
								</div>
							))}
					</details>
				)}
			</div>
			{saving && <SavePlaylistModal onClose={() => setSaving(false)} />}
		</div>
		</DragCtx.Provider>
	);
}

// Texte d'un message avec les @mentions mises en valeur
function RichText({ text }: { text: string }) {
	const st = useStore();
	const names = (st.room?.members ?? []).map((m) => m.name).sort((a, b) => b.length - a.length);
	if (!names.length) return <>{text}</>;
	const esc = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
	const parts = text.split(new RegExp(`(@(?:${esc}))(?![\\w-])`, "gi"));
	return (
		<>
			{parts.map((p, i) =>
				i % 2 ? (
					<span key={i} className="ts-mention">
						{p}
					</span>
				) : (
					<React.Fragment key={i}>{p}</React.Fragment>
				),
			)}
		</>
	);
}

function ChatTab() {
	const st = useStore();
	const [v, setV] = React.useState("");
	const [sel, setSel] = React.useState(0);
	const ref = React.useRef<HTMLDivElement>(null);
	const input = React.useRef<HTMLInputElement>(null);
	React.useEffect(() => {
		if (ref.current) ref.current.scrollTop = 1e9;
	}, [st.chat.length]);
	// Suggestions quand on tape @
	const at = /(^|\s)@([^\s@]*)$/.exec(v);
	const suggestions = at ? (st.room?.members ?? []).filter((m) => m.id !== st.you && m.name.toLowerCase().startsWith(at[2].toLowerCase())).slice(0, 5) : [];
	const pick = (name: string) => {
		setV(v.replace(/@([^\s@]*)$/, `@${name} `));
		setSel(0);
		input.current?.focus();
	};
	const go = () => {
		if (v.trim()) send({ type: "chat", text: v.trim(), ...(st.replyTo ? { replyTo: { cid: st.replyTo.cid } } : {}) });
		setV("");
		update({ replyTo: null });
	};
	const onKey = (e: React.KeyboardEvent) => {
		if (suggestions.length && (e.key === "Tab" || (e.key === "Enter" && at && at[2] !== suggestions[sel]?.name))) {
			e.preventDefault();
			return pick(suggestions[Math.min(sel, suggestions.length - 1)].name);
		}
		if (suggestions.length && e.key === "ArrowDown") return setSel((sel + 1) % suggestions.length);
		if (suggestions.length && e.key === "ArrowUp") return setSel((sel - 1 + suggestions.length) % suggestions.length);
		if (e.key === "Escape" && st.replyTo) return update({ replyTo: null });
		if (e.key === "Enter") go();
	};
	return (
		<div className="ts-tabbody">
			<div className="ts-scroll ts-chat" ref={ref}>
				{!st.chat.length && <div className="ts-empty">Dites bonjour 👋 · Tape @ pour mentionner quelqu'un</div>}
				{st.chat.map((c, i) =>
					c.system ? (
						<div key={i} className="ts-sys">
							{c.text}
						</div>
					) : (
						<div key={i} className={cx("ts-msg", c.fromId === st.you && "ts-mine", c.fromId !== st.you && mentionsMe(c.text) && "ts-msg-mention")}>
							<Avatar id={c.fromId} name={c.from} size={26} />
							<div className="ts-bubble">
								{c.replyTo && (
									<div className="ts-quote">
										<b>{c.replyTo.from}</b> {c.replyTo.text}
									</div>
								)}
								<div className="ts-msg-head">
									<b style={{ color: colorFor(c.fromId || c.from) }}>{c.from}</b>
									<span>{new Date(c.t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
								</div>
								<div className="ts-msg-text">
									<RichText text={c.text} />
								</div>
							</div>
							{c.cid != null && (
								<button
									className="ts-icon ts-reply-btn"
									title="Répondre"
									onClick={() => {
										update({ replyTo: { cid: c.cid!, from: c.from ?? "", text: c.text } });
										input.current?.focus();
									}}
								>
									↩
								</button>
							)}
						</div>
					),
				)}
			</div>
			{st.replyTo && (
				<div className="ts-replybar">
					<span>
						↩ Réponse à <b>{st.replyTo.from}</b> : {st.replyTo.text.slice(0, 80)}
					</span>
					<button className="ts-icon" onClick={() => update({ replyTo: null })}>
						✕
					</button>
				</div>
			)}
			<div className="ts-chat-input">
				{suggestions.length > 0 && (
					<div className="ts-suggest">
						{suggestions.map((m, i) => (
							<button key={m.id} className={cx(i === sel && "ts-on")} onMouseDown={(e) => (e.preventDefault(), pick(m.name))}>
								<Avatar id={m.id} name={m.name} size={20} /> {m.name}
							</button>
						))}
					</div>
				)}
				<div className="ts-row">
					<input ref={input} value={v} onChange={(e) => (setV(e.target.value), setSel(0))} onKeyDown={onKey} maxLength={500} placeholder="Message… (@ pour mentionner)" />
					<button className="ts-primary" onClick={go}>
						Envoyer
					</button>
				</div>
			</div>
		</div>
	);
}

const latencyClass = (ms?: number | null) => (ms == null ? "" : ms < 120 ? "ts-good" : ms < 300 ? "ts-mid" : "ts-badl");

const ringOf = (status: string) => (status === "synced" ? "ts-ring-ok" : status === "error" || status === "noTidal" ? "ts-ring-err" : status === "idle" ? "ts-ring-idle" : "ts-ring-load");
const stateText = (m: Member) => {
	if (m.status === "synced") {
		const e = (m.statusMsg || "").match(/^Écart (-?[\d.]+) s/);
		return e ? `Calé · ${Math.abs(Number(e[1])).toFixed(1).replace(".", ",")} s` : m.statusMsg || "Calé";
	}
	return m.statusMsg || STATUS[m.status] || "…";
};

function MemberRow({ m }: { m: Member }) {
	const st = useStore();
	const r = st.room!;
	const host = isHost();
	const isMe = m.id === st.you;
	const rtt = isMe ? st.rtt : m.rtt;
	const ring = ringOf(m.status);
	return (
		<div className="ts-member">
			<div className={cx("ts-ring", ring)}>
				<Avatar id={m.id} name={m.name} size={40} />
			</div>
			<div className="ts-meta">
				<div className="ts-t1 ts-member-name">
					{m.name}
					{m.id === r.hostId && <span className="ts-hostbadge">Hôte</span>}
					{isMe ? <span className="ts-muted"> (toi)</span> : m.tidalName && m.tidalName !== m.name ? <span className="ts-muted ts-tidalname" title="Pseudo Tidal"> ({m.tidalName})</span> : null}
				</div>
				<div className={cx("ts-t2", "ts-member-state", ring)} title={m.statusMsg}>
					{stateText(m)}
				</div>
			</div>
			<div className="ts-member-side">
				{rtt != null && (
					<span className={cx("ts-latency", latencyClass(rtt))} title="Latence avec le serveur">
						{rtt} ms
					</span>
				)}
				{host && !isMe && (
					<div className="ts-row" style={{ gap: 2 }}>
						<button className="ts-icon" aria-label={`Donner le rôle d'hôte à ${m.name}`} title="Donner le rôle d'hôte" onClick={async () => (await ask({ title: `Donner le rôle d'hôte à ${m.name} ?`, message: "Il pourra changer les réglages de la salle et retirer des membres. Tu ne seras plus l'hôte.", ok: "Donner", icon: "👑" })) && send({ type: "giveHost", id: m.id })}>
							{I.crown}
						</button>
						<button className="ts-icon" aria-label={`Retirer ${m.name}`} title="Retirer de la salle" onClick={async () => (await ask({ title: `Retirer ${m.name} ?`, message: "Il sera déconnecté de la salle. Il pourra revenir s'il a le code.", ok: "Retirer", danger: true, icon: "🚪" })) && send({ type: "kick", id: m.id })}>
							✕
						</button>
					</div>
				)}
			</div>
		</div>
	);
}

function MembersTab({ openSettings }: { openSettings: () => void }) {
	const st = useStore();
	const r = st.room!;
	return (
		<div className="ts-tabbody">
			<div className="ts-scroll">
				<div className="ts-section">En train d'écouter</div>
				<div className="ts-memberlist">
					{r.members.map((m) => (
						<MemberRow key={m.id} m={m} />
					))}
				</div>
				<div className="ts-invitecard">
					<div className="ts-meta">
						<div className="ts-t1">Invite tes amis</div>
						<div className="ts-t2">
							Code <b className="ts-mono">{r.code}</b> ou lien direct
						</div>
					</div>
					<button className="ts-primary" onClick={copyInvite}>
						Copier le lien
					</button>
				</div>
			</div>
			<button className="ts-sidefoot" onClick={openSettings}>
				{Ic.gear(15)} Suivi auto, latence et rapport de bug : menu ⚙
			</button>
		</div>
	);
}

function UiScaleControl() {
	const [v, setV] = React.useState(settings.uiScale || 100);
	const change = (n: number) => {
		setUiScale(n);
		setV(settings.uiScale);
	};
	return (
		<div className="ts-scalectl">
			<label htmlFor="ts-uiscale">Taille de l'interface : {v} %</label>
			<div className="ts-row" style={{ gap: 8 }}>
				<button className="ts-icon" aria-label="Plus petit" onClick={() => change(v - 10)}>
					A−
				</button>
				<input id="ts-uiscale" type="range" min={60} max={160} step={5} value={v} onChange={(e) => change(Number(e.target.value))} />
				<button className="ts-icon" aria-label="Plus grand" onClick={() => change(v + 10)}>
					A+
				</button>
				<button className="ts-chip" disabled={v === 100} onClick={() => change(100)}>
					Auto
				</button>
			</div>
			<div className="ts-hint">S'ajoute à l'adaptation automatique à ton écran. Raccourcis : Ctrl+Alt+= / Ctrl+Alt+−.</div>
		</div>
	);
}

function AvatarPicker() {
	const st = useStore();
	const [src, setSrc] = React.useState<AvatarSource>((settings.avatarSource || "tidal") as AvatarSource);
	const [discord, setDiscord] = React.useState(settings.avatarDiscord || "");
	const [preview, setPreview] = React.useState<string | null>(null);
	const fileRef = React.useRef<HTMLInputElement>(null);
	React.useEffect(() => {
		let alive = true;
		const p = src === "photo" ? Promise.resolve(settings.avatarPhoto || null) : src === "discord" ? Promise.resolve(isDiscordImage(discord) ? discord : null) : src === "tidal" ? tidalProfilePicture() : Promise.resolve(null);
		p.then((u) => alive && setPreview(u));
		return () => {
			alive = false;
		};
	}, [src, discord, st.reportId]);
	const choose = (s: AvatarSource) => {
		setSrc(s);
		if (s === "photo" && !settings.avatarPhoto) return fileRef.current?.click();
		if (s === "discord" && !isDiscordImage(settings.avatarDiscord || "")) return; // on attend le lien
		setAvatarSource(s);
	};
	return (
		<div className="ts-avpick">
			<label>Photo de profil</label>
			<div className="ts-row" style={{ gap: 14, alignItems: "center" }}>
				<span className="ts-avatar ts-avatar-img ts-avpick-preview" style={{ background: preview ? undefined : colorFor(st.you || settings.name) }}>
					{preview ? <img src={preview} alt="" /> : initials(settings.name || "?")}
				</span>
				<Segmented
					value={src}
					options={[
						["tidal", "Tidal"],
						["photo", "Importer"],
						["discord", "Discord"],
						["initials", "Initiales"],
					]}
					onChange={(v) => choose(v as AvatarSource)}
				/>
			</div>
			<input
				ref={fileRef}
				type="file"
				accept="image/*"
				style={{ display: "none" }}
				onChange={async (e) => {
					const f = e.target.files?.[0];
					e.target.value = "";
					if (!f) return;
					try {
						settings.avatarPhoto = await fileToAvatar(f);
						setSrc("photo");
						setPreview(settings.avatarPhoto);
						setAvatarSource("photo");
					} catch (err: any) {
						toast(err?.message ?? "Image illisible");
					}
				}}
			/>
			{src === "photo" && (
				<button className="ts-ghost" style={{ marginTop: 8 }} onClick={() => fileRef.current?.click()}>
					Choisir une autre photo…
				</button>
			)}
			{src === "discord" && (
				<>
					<div className="ts-row" style={{ gap: 8, marginTop: 8 }}>
						<input value={discord} placeholder="https://cdn.discordapp.com/avatars/…" onChange={(e) => setDiscord(e.target.value)} style={{ flex: 1 }} />
						<button
							className="ts-primary"
							disabled={!isDiscordImage(discord)}
							onClick={() => {
								settings.avatarDiscord = discord.trim();
								setAvatarSource("discord");
							}}
						>
							Utiliser
						</button>
					</div>
					<div className="ts-hint">Dans Discord : clique sur ta photo de profil, puis clic droit sur la grande photo → « Copier le lien de l'image », et colle-le ici.</div>
				</>
			)}
			{src === "tidal" && <div className="ts-hint">La photo de ton profil Tidal. Si tu n'en as pas, tes initiales sont affichées.</div>}
		</div>
	);
}

function TitleStyleSwitch() {
	const [on, setOn] = React.useState(settings.coverTitleStyle !== false);
	return (
		<label className="ts-switch" title="La police du titre change selon l'ambiance de la pochette (sombre, pastel, colorée, rétro…)">
			<input
				type="checkbox"
				checked={on}
				onChange={(e) => {
					setCoverTitleStyle(e.target.checked);
					setOn(e.target.checked);
				}}
			/>
			<span>Style du titre selon la pochette</span>
		</label>
	);
}

function MySettings() {
	const st = useStore();
	const ctrl = canControl();
	const [auto, setAuto] = React.useState(settings.autoFollow);
	const [lat, setLat] = React.useState(settings.seekLatencyMs);
	return (
		<>
			<div className="ts-mysync">
				<SyncPill />
			</div>
			<AvatarPicker />
			<UiScaleControl />
			<TitleStyleSwitch />
			<label className="ts-switch" title="Quand tu changes de morceau, mets pause ou avances dans Tidal, toute la salle suit">
				<input type="checkbox" checked={auto} disabled={!ctrl} onChange={(e) => setAuto((settings.autoFollow = e.target.checked))} />
				<span>Mes changements dans Tidal sont suivis par la salle</span>
			</label>
			<label htmlFor="ts-lat">Compensation de latence : {lat} ms</label>
			<input id="ts-lat" type="range" min={0} max={1000} step={50} value={lat} onChange={(e) => setLat((settings.seekLatencyMs = Number(e.target.value)))} />
			<div className="ts-hint">À augmenter si tu entends toujours le morceau un peu en retard sur les autres.</div>
			<div className="ts-row" style={{ flexWrap: "wrap", marginTop: 14 }}>
				<button className="ts-ghost" onClick={resync}>
					{Ic.sync(15)} Me resynchroniser
				</button>
				<button className="ts-ghost" title="Envoie le journal de synchro pour qu'on puisse corriger un bug" onClick={sendReport}>
					🐞 Envoyer un rapport
				</button>
			</div>
			{st.reportId && (
				<div className="ts-report">
					Rapport envoyé · code <b>{st.reportId}</b>
					<button className="ts-chip" onClick={() => copyText(st.reportId!).then((ok) => ok && toast("Code copié", "info"))}>
						Copier
					</button>
				</div>
			)}
		</>
	);
}

function SettingsModal({ onClose }: { onClose: () => void }) {
	const st = useStore();
	const r = st.room!;
	const [name, setName] = React.useState(r.name);
	const [isPublic, setPublic] = React.useState(r.isPublic);
	const [pw, setPw] = React.useState("");
	const [changePw, setChangePw] = React.useState(false);
	const [control, setControl] = React.useState(r.settings.control);
	const [add, setAdd] = React.useState(r.settings.add);
	const [mode, setMode] = React.useState(r.settings.queueMode);
	const [radio, setRadio] = React.useState(!!r.settings.radio);
	const host = isHost();
	const [tab, setTab] = React.useState<"me" | "room">("me");
	const save = () => {
		send({ type: "settings", name, isPublic, control, add, queueMode: mode, radio, ...(changePw ? { password: pw } : {}) });
		onClose();
	};
	return (
		<Modal title="Réglages" onClose={onClose}>
			{host && (
				<Segmented
					value={tab}
					options={[
						["me", "Moi"],
						["room", "La salle"],
					]}
					onChange={setTab}
				/>
			)}
			{tab === "me" || !host ? (
				<MySettings />
			) : (
				<>
			<label>Nom</label>
			<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
			<label>Visibilité</label>
			<Segmented
				value={isPublic ? "pub" : "priv"}
				options={[
					["pub", `${I.globe} Publique`],
					["priv", `${I.lock} Privée`],
				]}
				onChange={(v) => setPublic(v === "pub")}
			/>
			<label>Mot de passe {r.locked ? "(actif)" : "(aucun)"}</label>
			{changePw ? (
				<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Laisser vide pour retirer le mot de passe" autoFocus />
			) : (
				<button className="ts-ghost" onClick={() => setChangePw(true)}>
					{r.locked ? "Changer ou retirer" : "Ajouter un mot de passe"}
				</button>
			)}
			<label>Qui contrôle la lecture (pause, suivant, avancer)</label>
			<Segmented
				value={control}
				options={[
					["all", "Tout le monde"],
					["host", "Seulement moi"],
				]}
				onChange={setControl}
			/>
			<label>Qui peut ajouter des morceaux</label>
			<Segmented
				value={add}
				options={[
					["all", "Tout le monde"],
					["host", "Seulement moi"],
				]}
				onChange={setAdd}
			/>
			<label>Ordre de la file</label>
			<Segmented
				value={mode}
				options={[
					["normal", "Dans l'ordre d'ajout"],
					["fair", "Chacun son tour"],
				]}
				onChange={setMode}
			/>
			<div className="ts-hint">« Chacun son tour » alterne les morceaux de chaque personne, pour que personne ne monopolise la file.</div>
			<label>Mode radio</label>
			<Segmented
				value={radio ? "on" : "off"}
				options={[
					["off", "Désactivé"],
					["on", "📻 Activé"],
				]}
				onChange={(v) => setRadio(v === "on")}
			/>
			<div className="ts-hint">Quand la file arrive au bout, des morceaux similaires au dernier joué sont ajoutés automatiquement.</div>
			<button className="ts-primary ts-block" style={{ marginTop: 16 }} onClick={save}>
				Enregistrer
			</button>
				</>
			)}
		</Modal>
	);
}

function DiscordModal({ onClose }: { onClose: () => void }) {
	const [url, setUrl] = React.useState(settings.discordWebhook || "");
	const [auto, setAuto] = React.useState(!!settings.discordAutoPost);
	const [editing, setEditing] = React.useState(!settings.discordWebhook);
	const [busy, setBusy] = React.useState(false);
	const valid = isWebhook(url);
	const saveUrl = () => {
		settings.discordWebhook = url.trim();
		setEditing(false);
	};
	return (
		<Modal title="Partager sur Discord" onClose={onClose}>
			{editing ? (
				<>
					<div className="ts-hint" style={{ marginTop: 0, lineHeight: 1.6 }}>
						Une seule fois : dans Discord, ouvre les <b>paramètres du salon</b> où poster → <b>Intégrations</b> → <b>Webhooks</b> → <b>Nouveau webhook</b> → <b>Copier l'URL du webhook</b>, puis colle-la ici. Elle reste sur ton PC.
					</div>
					<label>URL du webhook</label>
					<input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://discord.com/api/webhooks/…" autoFocus />
					{url && !valid && <div className="ts-hint ts-bad-text">Ce n'est pas une adresse de webhook Discord.</div>}
					<button className="ts-primary ts-block" style={{ marginTop: 14 }} disabled={!valid} onClick={saveUrl}>
						Enregistrer
					</button>
				</>
			) : (
				<>
					<div className="ts-hint" style={{ marginTop: 0 }}>
						Salon Discord relié.{" "}
						<button className="ts-link" onClick={() => setEditing(true)}>
							Changer
						</button>
					</div>
					<button
						className="ts-primary ts-block"
						style={{ marginTop: 12 }}
						disabled={busy}
						onClick={async () => {
							setBusy(true);
							try {
								const res = await shareInvite();
								if (res.ok) onClose();
							} catch {
								toast("Impossible de poster sur Discord. Vérifie l'URL du webhook.");
							}
							setBusy(false);
						}}
					>
						{busy ? "Envoi…" : "Poster l'invitation dans le salon"}
					</button>
					<label className="ts-switch" style={{ margin: "16px 0 0" }}>
						<input type="checkbox" checked={auto} onChange={(e) => setAuto((settings.discordAutoPost = e.target.checked))} />
						<span>Poster chaque nouveau morceau dans le salon (quand je suis l'hôte)</span>
					</label>
				</>
			)}
		</Modal>
	);
}

function RoomView() {
	const st = useStore();
	const r = st.room!;
	const it = currentItem();
	const accent = useAccent(it?.cover);
	React.useEffect(() => setDiscordAccent(accent ?? undefined), [accent]);
	const [tab, setTab] = React.useState<"queue" | "chat" | "members">("queue");
	const [showSettings, setShowSettings] = React.useState(false);
	const [showDiscord, setShowDiscord] = React.useState(false);
	React.useEffect(() => {
		if (tab === "chat" && st.unread) update({ unread: 0 });
	}, [tab, st.unread]);
	const upcoming = Math.max(0, r.queue.length - r.current - 1);
	const style = { "--ts-accent": accent || "#33ffee", "--ts-cover": it?.cover ? `url("${it.cover}")` : "none", "--ts-glow": accent ? accent.replace("rgb(", "rgba(").replace(")", ", .45)") : "rgba(51,255,238,.18)" } as React.CSSProperties;
	return (
		<div className="ts-room" style={style}>
			<div className="ts-backdrop" />
			<div className="ts-roomhead">
				<div className="ts-roomtitle">
					<div>
						<div className="ts-roomkind">{r.isPublic ? "Salle publique" : "Salle privée"}</div>
						<div className="ts-roomname">{r.name}</div>
					</div>
					<button className="ts-codechip" onClick={copyInvite} title="Copier l'invitation">
						<span>Code</span> <b>{r.code}</b> {Ic.copy()}
					</button>
				</div>
				<div style={{ flex: 1 }} />
				<SyncPill />
				<button className="ts-primary ts-invite" onClick={copyInvite}>
					Inviter
				</button>
				<button className="ts-ghost ts-discord" onClick={() => setShowDiscord(true)} title="Partager sur Discord">
					Discord
				</button>
				<button className="ts-roundbtn" onClick={() => setShowSettings(true)} aria-label="Réglages" title="Réglages">
					{Ic.gear()}
				</button>
				<button className="ts-ghost" onClick={async () => (await ask({ title: "Quitter la salle ?", message: r.members.length > 1 ? (isHost() ? "Le rôle d'hôte passera automatiquement à quelqu'un d'autre." : "Tu pourras revenir avec le même code.") : "Tu es seul : la salle disparaîtra après un moment.", ok: "Quitter", danger: true, icon: "👋" })) && leave()}>
					Quitter
				</button>
			</div>

			<div className="ts-roomgrid">
				<div className="ts-main">
					<NowPlaying />
					<AddBar />
				</div>
				<div className="ts-side">
					<div className="ts-tabs">
						<button className={cx(tab === "queue" && "ts-on")} onClick={() => setTab("queue")}>
							File {upcoming ? <span className="ts-num">{upcoming}</span> : null}
						</button>
						<button className={cx(tab === "chat" && "ts-on")} onClick={() => setTab("chat")}>
							Chat {st.unread && tab !== "chat" ? <span className="ts-num ts-num-hot">{st.unread}</span> : null}
						</button>
						<button className={cx(tab === "members" && "ts-on")} onClick={() => setTab("members")}>
							Membres <span className="ts-num">{r.members.length}</span>
						</button>
					</div>
					{tab === "queue" && <QueueTab />}
					{tab === "chat" && <ChatTab />}
					{tab === "members" && <MembersTab openSettings={() => setShowSettings(true)} />}
				</div>
			</div>
			{showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
			{showDiscord && <DiscordModal onClose={() => setShowDiscord(false)} />}
		</div>
	);
}

function ConfirmDialog() {
	const st = useStore();
	const c = st.confirm;
	React.useEffect(() => {
		if (!c) return;
		const k = (e: KeyboardEvent) => {
			if (e.key === "Escape") closeConfirm(false);
			if (e.key === "Enter") closeConfirm(true);
		};
		window.addEventListener("keydown", k);
		return () => window.removeEventListener("keydown", k);
	}, [c]);
	if (!c) return null;
	return (
		<div className="ts-modal-bg" onMouseDown={(e) => e.target === e.currentTarget && closeConfirm(false)}>
			<div className="ts-modal ts-confirm">
				{c.icon && <div className={cx("ts-confirm-icon", c.danger && "ts-danger-icon")}>{c.icon}</div>}
				<h3>{c.title}</h3>
				{c.message && <p>{c.message}</p>}
				<div className="ts-confirm-actions">
					<button className="ts-ghost" onClick={() => closeConfirm(false)}>
						Annuler
					</button>
					<button className={c.danger ? "ts-danger" : "ts-primary"} onClick={() => closeConfirm(true)} autoFocus>
						{c.ok}
					</button>
				</div>
			</div>
		</div>
	);
}

function Toast() {
	const st = useStore();
	const [visible, setVisible] = React.useState(false);
	React.useEffect(() => {
		if (!st.toast) return;
		setVisible(true);
		const t = setTimeout(() => setVisible(false), st.toast.kind === "info" ? 2800 : 4500);
		return () => clearTimeout(t);
	}, [st.toast?.t]);
	return visible && st.toast ? <div className={cx("ts-toast", st.toast.kind === "info" && "ts-toast-info")}>{st.toast.msg}</div> : null;
}

// Mise à l'échelle automatique : l'interface est dessinée pour ~2200 px de large dans Tidal,
// et se réduit en proportion sur les écrans plus petits (1080p, portables…).
const BASE_W = 2200;
const PLAYER_BAR = 96; // barre de lecture de Tidal en bas
function useFitScale(ref: React.RefObject<HTMLDivElement | null>) {
	const [v, setV] = React.useState({ z: 1, h: 900 });
	React.useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const measure = () => {
			const r = el.getBoundingClientRect();
			const top = Math.max(0, r.top + (el.parentElement?.scrollTop ?? 0));
			const w = r.width || window.innerWidth;
			const h = Math.max(400, window.innerHeight - top - PLAYER_BAR);
			// La taille suit la largeur ; la hauteur restante est remplie par la pochette (voir styles.css)
			const auto = Math.max(0.65, Math.min(1, w / BASE_W));
			const z = Math.max(0.5, Math.min(1.6, auto * ((settings.uiScale || 100) / 100)));
			setV((o) => (Math.abs(o.z - z) < 0.005 && Math.abs(o.h - h) < 4 ? o : { z: Math.round(z * 1000) / 1000, h }));
		};
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(el);
		window.addEventListener("resize", measure);
		window.addEventListener(UI_SCALE_EVENT, measure);
		return () => {
			ro.disconnect();
			window.removeEventListener("resize", measure);
			window.removeEventListener(UI_SCALE_EVENT, measure);
		};
	}, []);
	return v;
}

export function TidalSyncPage() {
	const st = useStore();
	const ref = React.useRef<HTMLDivElement>(null);
	const fit = useFitScale(ref);
	return (
		<div className="ts-root" ref={ref} style={{ "--ts-z": fit.z, "--ts-avail": `${fit.h}px` } as React.CSSProperties}>
			{st.room ? (
				<RoomView />
			) : st.conn === "reconnecting" ? (
				<div className="ts-center">
					<div className="ts-spinner" />
					<div>Reconnexion à la salle {settings.lastCode}…</div>
					<div className="ts-hint">{st.connMsg}</div>
					<button className="ts-ghost" onClick={leave}>
						Annuler
					</button>
				</div>
			) : (
				<Lobby />
			)}
			<ConfirmDialog />
			<Toast />
		</div>
	);
}
