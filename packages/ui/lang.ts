// One language state for the whole pack. Saved in this browser only (localStorage, guarded).
// Every tool reads getLang() and re-renders on onLang(); the top bar and the `L` key call toggleLang().
import DATA from "virtual:pack";

export type Lang = "en" | "zh";
export type Txt = { en: string; zh: string };
const KEY = "ywsp-lang";

function initial(): Lang {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "en" || q === "zh") return q;
    const v = localStorage.getItem(KEY);
    if (v === "en" || v === "zh") return v;
  } catch { /* storage blocked: fall back to the default */ }
  return DATA.pack.default_lang === "zh" ? "zh" : "en";
}

let lang: Lang = initial();
const subs = new Set<(l: Lang) => void>();

const apply = () => { document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en"; };
apply();

export const getLang = () => lang;
export const isZh = () => lang === "zh";
export function setLang(l: Lang) {
  if (l === lang) return;
  lang = l;
  try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  apply();
  subs.forEach(f => f(l));
}
export const toggleLang = () => setLang(lang === "en" ? "zh" : "en");
export function onLang(fn: (l: Lang) => void) { subs.add(fn); return () => subs.delete(fn); }
/** Pick the current language from { en, zh } (falls back to English). */
export const tr = (o: Txt | undefined | null) => (o ? (lang === "zh" ? o.zh || o.en : o.en) : "");
/** Pick from a pair of strings. */
export const L = (en: string, zh: string) => (lang === "zh" ? zh || en : en);
