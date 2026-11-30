// Sharing builder model: packages → merged knowledge points → selection → deck config. No DOM here.
// Merge rules (knowledge map §2.2): one copy per module id, placed by the first selected package that lists it
// (the shared core otherwise); the shallowest depth wins; sections keep the global order; shared items lead each section.
import C, { type Depth, type Entry } from "virtual:sharing";

export const FRAME_FIRST = ["cover", "agenda"], FRAME_LAST = "thank-you";
export const FRAME = [...FRAME_FIRST, FRAME_LAST];
export const SECTIONS = Object.keys(C.site.sections);
const RANK: Record<Depth, number> = { core: 0, detail: 1, appendix: 2 };

export interface Point { id: string; depth: Depth; sec: string; from: string[] }
export type DepthMode = "overview" | "detailed";
export interface State {
  packages: string[]; depth: DepthMode; client: string;
  order: Record<string, string[]>;        // per section (and "frame")
  on: Set<string>; apx: Set<string>; dirty: boolean;
}

/** The merged knowledge points of the selected packages, in deck order. */
export function merge(pkgs: string[]): Point[] {
  const by = new Map<string, Point>(), seq: Point[] = [];
  const add = (e: Entry, from: string) => {
    const [id, depth, sec] = e, m = C.modules[id];
    if (!m) return;
    const p = by.get(id);
    if (p) { if (RANK[depth] < RANK[p.depth]) p.depth = depth; if (!p.from.includes(from)) p.from.push(from); return; }
    const np: Point = { id, depth, sec: sec || m.section, from: [from] };
    by.set(id, np); seq.push(np);
  };
  for (const k of pkgs) for (const e of C.site.packages[k]?.points || []) add(e, k);
  const shared: Point[] = [];
  for (const e of C.site.shared) {
    if (by.has(e[0])) { add(e, "shared"); continue; }
    add(e, "shared"); shared.push(by.get(e[0])!);
  }
  const rest = seq.filter(p => !shared.includes(p));
  const out: Point[] = [];
  for (const id of FRAME_FIRST) if (by.has(id)) out.push(by.get(id)!);
  for (const s of SECTIONS) {
    out.push(...shared.filter(p => p.sec === s && !FRAME.includes(p.id)));
    out.push(...rest.filter(p => p.sec === s));
  }
  if (by.has(FRAME_LAST)) out.push(by.get(FRAME_LAST)!);
  return out;
}

export const exportable = (id: string) => !!C.modules[id]?.exportable;
const included = (p: Point, d: DepthMode) => p.depth === "core" || p.depth === "appendix" || (d === "detailed" && p.depth === "detail");

export function newState(): State {
  return { packages: ["management"], depth: "overview", client: "", order: {}, on: new Set(), apx: new Set(), dirty: false };
}

/** Reset the selection to the defaults of the current packages and depth (drafts are never on). */
export function applyDefaults(st: State) {
  const pts = merge(st.packages);
  st.on = new Set(); st.apx = new Set(); st.order = { frame: [] };
  for (const s of SECTIONS) st.order[s] = [];
  for (const p of pts) {
    if (FRAME.includes(p.id)) { st.order.frame.push(p.id); st.on.add(p.id); continue; }
    st.order[p.sec].push(p.id);
    if (included(p, st.depth) && exportable(p.id)) { st.on.add(p.id); if (p.depth === "appendix") st.apx.add(p.id); }
  }
  st.dirty = false;
}

export function points(st: State) { return new Map(merge(st.packages).map(p => [p.id, p])); }

/** main (between agenda and thank-you) and appendix ids, exportable only, in the user's order */
export function selection(st: State) {
  const main: string[] = [], appendix: string[] = [];
  for (const s of SECTIONS) for (const id of st.order[s] || []) {
    if (!st.on.has(id) || !exportable(id)) continue;
    (st.apx.has(id) ? appendix : main).push(id);
  }
  return { main, appendix };
}

/** How many of the current points are drafts the default selection would include. */
export function waiting(st: State) {
  return merge(st.packages).filter(p => !FRAME.includes(p.id) && included(p, st.depth) && !exportable(p.id)).length;
}

export function cleanClient(s: string) { return String(s || "").replace(/\s+/g, " ").trim().slice(0, 60); }

/** §G.6: how much of the exported main deck each selected package actually covers. */
export function shares(st: State) {
  const s = selection(st), P = points(st), min = (C.site as any).min_share ?? 0.5;
  const out: Record<string, { own: number; total: number; share: number; ok: boolean; waiting: number }> = {};
  for (const k of st.packages) {
    const own = s.main.filter(id => P.get(id)?.from.includes(k)).length;
    const waiting = merge([k]).filter(p => !FRAME.includes(p.id) && p.from.includes(k) && included(p, st.depth) && !exportable(p.id)).length;
    const share = s.main.length ? own / s.main.length : 0;
    out[k] = { own, total: s.main.length, share, ok: share >= min, waiting };
  }
  const shared = s.main.filter(id => !(P.get(id)?.from || []).some(f => f !== "shared")).length;
  return { per: out, shared, min };
}

export function deckCfg(st: State, lang: "en" | "zh", date?: string) {
  const s = selection(st), first = C.site.packages[st.packages[0]];
  const honest = Object.values(shares(st).per).every(x => x.ok);
  const site = C.site as any;
  const pts = points(st), sec: Record<string, string> = {};
  for (const [id, p] of pts) sec[id] = p.sec;
  for (const id of [...s.main, ...s.appendix]) if (!exportable(id)) throw new Error(`'${id}' is waiting for review and can't be exported`);
  return { lang, packages: st.packages.slice(), depth: st.depth, main: s.main, appendix: s.appendix, client: cleanClient(st.client),
    title: honest ? first?.title : site.neutral_title, subtitle: honest ? first?.subtitle : site.neutral_subtitle, sec, date };
}

/** Package stats for the cards: slides and minutes at each depth (exportable now), and how many are waiting. */
export function packageStats(k: string) {
  const pts = merge([k]);
  const calc = (d: DepthMode) => {
    const inc = pts.filter(p => included(p, d) && p.depth !== "appendix");
    const ok = inc.filter(p => exportable(p.id));
    return { slides: ok.length, minutes: Math.round(ok.reduce((a, p) => a + C.modules[p.id].minutes, 0)), waiting: inc.length - ok.length };
  };
  return { overview: calc("overview"), detailed: calc("detailed") };
}

/* ───────── builder links ─────────
   v2: #/sharing?v=2&lang=en&p=management,finance&d=overview&m=<ids>&a=<appendix ids>&c=<client>
   v1 (old deck builder): #/b?v=1&lang=en&s=2&it=1&m=<ids>&a=<ids>&c=<client>, mapped to packages (site.yaml legacy_stages). */
export interface LinkCfg { lang: "en" | "zh"; packages: string[]; depth: DepthMode; main: string[]; appendix: string[]; client: string; legacy: boolean; explicit: boolean }

export function encode(st: State, lang: string) {
  const s = selection(st), q = ["v=2", "lang=" + lang, "p=" + st.packages.join(","), "d=" + st.depth,
    "m=" + s.main.map(encodeURIComponent).join(","), "a=" + s.appendix.map(encodeURIComponent).join(",")];
  if (cleanClient(st.client)) q.push("c=" + encodeURIComponent(cleanClient(st.client)));
  return "#/sharing?" + q.join("&");
}

export function decode(q: URLSearchParams): LinkCfg | null | false {
  const v = q.get("v");
  if (!v) return null;
  const list = (s: string | null) => (s || "").split(",").filter(id => C.modules[id]);
  const main = list(q.get("m")), appendix = list(q.get("a"));
  const lang = q.get("lang") === "zh" ? "zh" : "en", client = (q.get("c") || "").slice(0, 60);
  if (v === "2") {
    const packages = (q.get("p") || "").split(",").filter(k => C.site.packages[k]);
    if (!packages.length) return false;
    return { lang, packages, depth: q.get("d") === "detailed" ? "detailed" : "overview", main, appendix, client, legacy: false, explicit: q.has("m") || q.has("a") };
  }
  if (v === "1") {
    const L = C.site.legacy_stages, s = q.get("s") || "";
    if (!L[s]) return false;
    const packages = [L[s]];
    if (q.get("it") === "1" && L.it && !packages.includes(L.it)) packages.push(L.it);
    // keep the old selection: add any package that holds a module from the link
    for (const id of [...main, ...appendix]) {
      if (merge(packages).some(p => p.id === id)) continue;
      const k = Object.keys(C.site.packages).find(k => C.site.packages[k].points.some(e => e[0] === id));
      if (k && !packages.includes(k)) packages.push(k);
    }
    return { lang, packages, depth: "detailed", main, appendix, client, legacy: true, explicit: !!(main.length || appendix.length) };
  }
  return false;
}

/** Apply a decoded link: packages, depth, then the explicit selection and its order (drafts stay off). */
export function applyLink(st: State, c: LinkCfg) {
  st.packages = c.packages; st.depth = c.depth; applyDefaults(st);
  st.client = c.client;
  if (!c.explicit) return;
  st.on = new Set(FRAME); st.apx = new Set();
  for (const id of c.main) if (exportable(id)) st.on.add(id);
  for (const id of c.appendix) if (exportable(id)) { st.on.add(id); st.apx.add(id); }
  const seq = [...c.main, ...c.appendix];
  for (const s of SECTIONS) {
    const ids = st.order[s], picked = seq.filter(id => ids.includes(id));
    st.order[s] = [...picked, ...ids.filter(id => !picked.includes(id))];
  }
  st.dirty = true;
}
