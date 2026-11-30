// runtime/deck.ts — the HTML deck engine (ported from the deck builder's deck.js). Compiled to one inline script
// in every exported deck. Expects window.DECK = { lang, n, appendixFrom, titles:{en:[],zh:[]}, ui:{en:{},zh:{}}, still }
// and two .deck[lang] containers with the same number of .slide sections. No network access of any kind.
import { createMotion, enter, zoomFrom } from "./motion";
import { scenes } from "./scenes";

interface DeckCfg { lang?: string; n?: number; appendixFrom?: number; titles?: Record<string, string[]>; ui?: Record<string, Record<string, string>>; still?: boolean }
const D: DeckCfg = (window as any).DECK || {};
const stage = document.getElementById("stage")!, barfill = document.getElementById("barfill")!, ov = document.getElementById("ov")!;
let lang = D.lang === "zh" ? "zh" : "en";
let cur = 0;
const reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const still = reduce || !!D.still;
if (still) document.documentElement.classList.add("still");
const motion = createMotion(still);

const deckEl = () => stage.querySelector<HTMLElement>(`.deck[lang="${lang}"]`)!;
const slides = () => Array.from(deckEl().querySelectorAll<HTMLElement>(".slide"));
const N = () => slides().length;

let cleanup: (() => void) | null = null;
function scene(sl: HTMLElement) {
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  const name = sl.getAttribute("data-scene");
  if (name && scenes[name]) cleanup = scenes[name].run(sl, { still, lang });
}

let shown: HTMLElement | null = null;
function render(dir = 1) {
  stage.querySelectorAll<HTMLElement>(".deck").forEach(d => d.classList.toggle("on", d.getAttribute("lang") === lang));
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  const ss = slides(), next = ss[cur];
  const prev = shown && shown.closest(".deck") === deckEl() ? shown : null;
  if (shown && !prev) shown.classList.remove("active", "in", "enter", "back", "leave");
  enter(motion, next, prev, dir, ss);
  shown = next;
  barfill.style.width = ((cur + 1) / ss.length * 100) + "%";
  scene(next);
  if (ov.classList.contains("on")) paintOverview();
}
function go(n: number) {
  const t = Math.max(0, Math.min(N() - 1, n));
  if (t === cur && shown) return;
  const dir = t >= cur ? 1 : -1;
  cur = t; render(dir);
}

/* full window: scale by the 1280×800 design size, then stretch the stage to the window's shape (no letterbox) */
function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.width = (innerWidth / s) + "px";
  stage.style.height = (innerHeight / s) + "px";
  stage.style.transform = `scale(${s})`;
}

/* overview (O): a grid of the real slides at their final state; it zooms out from the current slide */
function paintOverview() {
  const ui = (D.ui || {})[lang] || {}, titles = (D.titles || {})[lang] || [];
  const g = document.createElement("div"); g.className = "grid still";
  const head = (t: string) => { const h = document.createElement("h5"); h.textContent = t; g.append(h); };
  head(ui.slides || "Slides");
  slides().forEach((sl, i) => {
    if (i === D.appendixFrom) head(ui.appendix || "Appendix");
    const b = document.createElement("button"); b.className = "t" + (i === cur ? " cur" : ""); b.dataset.i = String(i);
    const th = document.createElement("div"); th.className = "th";
    const c = sl.cloneNode(true) as HTMLElement;
    c.classList.remove("enter", "back", "leave"); c.classList.add("active", "in");
    const sc = c.getAttribute("data-scene"); if (sc && scenes[sc]?.final) scenes[sc].final!(c);
    c.querySelectorAll<HTMLElement>("[data-count]").forEach(e => { if (e.dataset.final) e.textContent = e.dataset.final; });
    const wrap = document.createElement("div"); wrap.className = "deck on"; wrap.lang = lang; wrap.append(c); th.append(wrap);
    const cap = document.createElement("div"); cap.className = "ttl";
    cap.innerHTML = `<b>${i + 1}</b><span></span>`; (cap.lastChild as HTMLElement).innerHTML = titles[i] || "";
    b.append(th, cap); g.append(b);
  });
  const k = document.createElement("div"); k.className = "keys"; k.innerHTML = ui.keys || ""; g.append(k);
  ov.replaceChildren(g);
  // stage font + tokens apply inside thumbnails because they sit in the same document; scale each one
  requestAnimationFrame(() => ov.querySelectorAll<HTMLElement>(".th").forEach(t => {
    const s = t.clientWidth / 1280, sl = t.querySelector<HTMLElement>(".slide")!;
    sl.style.transform = `scale(${s})`; sl.style.setProperty("--gut", "84px");
  }));
}
function overview(on?: boolean) {
  const v = on === undefined ? !ov.classList.contains("on") : on;
  if (v) {
    paintOverview(); ov.classList.add("on");
    const c = ov.querySelector<HTMLElement>(".t.cur");
    if (c) { c.scrollIntoView({ block: "center" }); c.focus({ preventScroll: true }); }
    requestAnimationFrame(() => zoomFrom(motion, ov, ov.querySelector(".t.cur")));
  } else { ov.classList.remove("on", "zoom"); ov.replaceChildren(); }
}
ov.addEventListener("click", e => {
  const t = (e.target as HTMLElement).closest<HTMLElement>(".t");
  if (!t) { overview(false); return; }
  overview(false); go(+t.dataset.i!);
});

function toggleLang() { lang = lang === "en" ? "zh" : "en"; shown?.classList.remove("active", "in"); shown = null; render(1); }

addEventListener("keydown", e => {
  const tg = (e.target as HTMLElement)?.tagName;
  if (tg === "INPUT" || tg === "TEXTAREA") return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (tg === "BUTTON" && (e.key === " " || e.key === "Enter") && !ov.classList.contains("on")) return;
  const k = e.key;
  if (k === "Escape") { overview(false); return; }
  if (k === "f" || k === "F") {
    e.preventDefault();
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
    return;
  }
  if (k === "o" || k === "O") { e.preventDefault(); overview(); return; }
  if (k === "h" || k === "H") { e.preventDefault(); document.body.classList.toggle("clean"); return; }
  if (k === "l" || k === "L") { e.preventDefault(); toggleLang(); return; }
  if (ov.classList.contains("on")) return;
  if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown" || k === " ") { e.preventDefault(); go(cur + 1); }
  else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") { e.preventDefault(); go(cur - 1); }
  else if (k === "Home") { e.preventDefault(); go(0); }
  else if (k === "End") { e.preventDefault(); go(N() - 1); }
});

/* click: right two-thirds forward, left third back; interactive elements don't advance */
document.getElementById("fit")!.addEventListener("click", e => {
  if ((e.target as HTMLElement).closest("button,a,input,label,[data-int]")) return;
  if (ov.classList.contains("on")) return;
  go(cur + (e.clientX < innerWidth / 3 ? -1 : 1));
});

let tx = 0, ty = 0;
addEventListener("touchstart", e => { tx = e.changedTouches[0].clientX; ty = e.changedTouches[0].clientY; }, { passive: true });
addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
}, { passive: true });

/* the builder preview drives the deck through postMessage (same document only, no network) */
addEventListener("message", e => {
  const m = e.data || {};
  if (m.yw === "go") go(m.n);
  if (m.yw === "lang" && (m.lang === "en" || m.lang === "zh") && m.lang !== lang) { lang = m.lang; shown = null; render(1); }
});

/* print and PDF: every slide at its final state */
addEventListener("beforeprint", () => document.querySelectorAll<HTMLElement>(".slide[data-scene]").forEach(sl => scenes[sl.dataset.scene!]?.final?.(sl)));

addEventListener("resize", fit);
fit();
/* deep link: #7 (slide 7) or #zh-7 (slide 7 in Chinese) */
const hm = location.hash.match(/^#(?:(en|zh)-)?(\d+)$/);
if (hm && hm[1]) lang = hm[1];
cur = Math.max(0, Math.min(N() - 1, (hm ? +hm[2] : 1) - 1));
render(1);
(window as any).YWDeck = { go, get cur() { return cur; }, get lang() { return lang; }, toggleLang, overview };
