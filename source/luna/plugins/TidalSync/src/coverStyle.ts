// Style du titre selon l'ambiance de la pochette.
// On analyse la pochette (couleurs, luminosité, contraste, grain) et on choisit l'un des 8 styles.
// Même pochette = toujours le même style. Les polices sont servies par le serveur TidalSync et chargées
// en mémoire (Tidal bloque les polices venues d'Internet).
import { normalizeUrl } from "./connection";
import { settings } from "./settings";

export type TitleStyle = "elegant" | "impact" | "doux" | "pop" | "retro" | "neon" | "brut" | "aerien";
export type CoverLook = { style: TitleStyle; colors: string[]; glow: string };

const FONT_FILES: Record<TitleStyle, { family: string; file: string; style?: string; weight?: string }> = {
	elegant: { family: "TS Serif", file: "dm-serif-italic.woff2", style: "italic" },
	impact: { family: "TS Anton", file: "anton.woff2" },
	doux: { family: "TS Fredoka", file: "fredoka.woff2", weight: "600" },
	pop: { family: "TS Bricolage", file: "bricolage.woff2", weight: "800" },
	retro: { family: "TS Typewriter", file: "special-elite.woff2" },
	neon: { family: "TS Righteous", file: "righteous.woff2" },
	brut: { family: "TS Archivo", file: "archivo-black.woff2" },
	aerien: { family: "TS Space", file: "space-grotesk-light.woff2", weight: "300" },
};

const loaded = new Map<TitleStyle, Promise<boolean>>();
export function loadTitleFont(style: TitleStyle): Promise<boolean> {
	let p = loaded.get(style);
	if (p) return p;
	const f = FONT_FILES[style];
	p = (async () => {
		try {
			const base = normalizeUrl(settings.serverUrl).replace(/^ws/, "http").replace(/\/+$/, "");
			const res = await fetch(`${base}/fonts/${f.file}`);
			if (!res.ok) return false;
			const face = new FontFace(f.family, await res.arrayBuffer(), { style: f.style ?? "normal", weight: f.weight ?? "400" });
			await face.load();
			(document.fonts as any).add(face);
			return true;
		} catch {
			return false; // on garde la police de secours du style
		}
	})();
	loaded.set(style, p);
	return p;
}

// ---- Analyse de la pochette ----
const cache = new Map<string, Promise<CoverLook | null>>();
const hex = (r: number, g: number, b: number) => "#" + [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");

function hsv(r: number, g: number, b: number) {
	const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
	let h = 0;
	if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
	return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max / 255 };
}

export function coverLook(src?: string | null): Promise<CoverLook | null> {
	if (!src) return Promise.resolve(null);
	let p = cache.get(src);
	if (p) return p;
	p = new Promise((resolve) => {
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => {
			try {
				const N = 32;
				const cv = document.createElement("canvas");
				cv.width = cv.height = N;
				const g = cv.getContext("2d", { willReadFrequently: true })!;
				g.drawImage(img, 0, 0, N, N);
				const d = g.getImageData(0, 0, N, N).data;
				const lum: number[] = [];
				let sumL = 0, sumS = 0, vivid = 0, vividOnDark = 0, warm = 0;
				const hueBins = new Array(12).fill(0);
				const binColor: number[][] = Array.from({ length: 12 }, () => [0, 0, 0, 0]);
				for (let i = 0; i < d.length; i += 4) {
					const r = d[i], gg = d[i + 1], b = d[i + 2];
					const L = (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255;
					const c = hsv(r, gg, b);
					lum.push(L);
					sumL += L;
					sumS += c.s;
					if (c.s > 0.45 && c.v > 0.45) {
						vivid++;
						const bin = Math.floor(c.h / 30) % 12;
						hueBins[bin]++;
						const bc = binColor[bin];
						bc[0] += r; bc[1] += gg; bc[2] += b; bc[3]++;
						if (c.v > 0.6) vividOnDark++;
					}
					if (c.h >= 20 && c.h <= 55 && c.s > 0.18 && c.s < 0.65 && c.v > 0.25 && c.v < 0.85) warm++;
				}
				const n = lum.length;
				const L = sumL / n, S = sumS / n;
				const sd = Math.sqrt(lum.reduce((a, x) => a + (x - L) ** 2, 0) / n);
				// Grain : écart moyen entre pixels voisins
				let grain = 0;
				for (let y = 0; y < N; y++) for (let x = 1; x < N; x++) grain += Math.abs(lum[y * N + x] - lum[y * N + x - 1]);
				grain /= N * (N - 1);
				const hues = hueBins.filter((c) => c > n * 0.03).length;
				const vividShare = vivid / n;
				const warmShare = warm / n;
				const darkShare = lum.filter((x) => x < 0.22).length / n;

				let style: TitleStyle;
				if (S < 0.09) style = L > 0.72 ? "aerien" : sd > 0.2 ? "brut" : "elegant"; // sans couleur
				else if (darkShare > 0.55 && vividShare > 0.06 && vividOnDark / n > 0.05 && S > 0.2) style = "neon"; // sombre + couleurs vives
				else if (warmShare > 0.5 && hues <= 2 && S > 0.2 && S < 0.75) style = "retro"; // sépia, tons chauds délavés
				else if (hues <= 2 && vividShare > 0.25 && darkShare > 0.3) style = "impact"; // deux tons forts (ex. rouge et noir)
				else if (L > 0.8 && S < 0.12) style = "aerien"; // très clair, presque blanc
				else if (L > 0.6 && S < 0.45) style = "doux"; // pastel
				else if (hues >= 3 && vividShare > 0.25) style = "pop"; // très coloré
				else if (sd > 0.27) style = "impact"; // très contrasté
				else if (L < 0.32 && S < 0.35) style = "elegant"; // sombre et sobre
				else if (vividShare > 0.35) style = "pop";
				else style = sd > 0.2 ? "impact" : "elegant";
				void grain;

				// Couleurs dominantes vives (pour le dégradé du style Pop et le halo du Néon)
				const colors = binColor
					.map((c) => (c[3] ? { n: c[3], hex: hex(c[0] / c[3], c[1] / c[3], c[2] / c[3]) } : null))
					.filter((x): x is { n: number; hex: string } => !!x)
					.sort((a, b) => b.n - a.n)
					.slice(0, 3)
					.map((x) => x.hex);
				resolve({ style, colors, glow: colors[0] ?? "#22d3ee" });
			} catch {
				resolve(null); // image protégée (CORS) : pas de style particulier
			}
		};
		img.onerror = () => resolve(null);
		img.src = src;
	});
	cache.set(src, p);
	return p;
}
