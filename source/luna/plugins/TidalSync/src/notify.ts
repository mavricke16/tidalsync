// Petites notifications dans Tidal quand la page TidalSync est fermée (messages, mentions).
let opener: () => void = () => {};
export const setNotifyOpener = (fn: () => void) => (opener = fn);
export const pageOpen = () => !!document.querySelector(".ts-root");

let box: HTMLDivElement | null = null;
export function domNotify(title: string, text: string, color = "#33ffee") {
	if (!box || !box.isConnected) {
		box = document.createElement("div");
		box.id = "ts-notify";
		(document.body ?? document.documentElement).appendChild(box);
	}
	const el = document.createElement("div");
	el.className = "ts-notif";
	const b = document.createElement("b");
	b.textContent = title;
	b.style.color = color;
	const t = document.createElement("span");
	t.textContent = text;
	el.append(b, t);
	el.onclick = () => {
		opener();
		el.remove();
	};
	box.appendChild(el);
	while (box.children.length > 3) box.firstElementChild?.remove();
	setTimeout(() => el.classList.add("ts-notif-out"), 5200);
	setTimeout(() => el.remove(), 5600);
}
export const removeNotify = () => box?.remove();
