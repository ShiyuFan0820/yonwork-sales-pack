import "virtual:tokens.css";
import "../../packages/tokens/fonts.css";
import "../../packages/ui/ui.css";
import DATA from "virtual:pack";
import { onLang, toggleLang, tr } from "../../packages/ui/lang";
import { renderTopbar } from "../../packages/ui/topbar";
import { typing } from "../../packages/ui/util";
import type { PackApp } from "./app";
import { createHome } from "./home";
import { parse, type Route, type Tool } from "./router";

// Each tool loads on first visit (its own chunk) and stays mounted, so state survives switching tools.
const loaders: Record<Exclude<Tool, "home">, () => Promise<{ default: () => PackApp }>> = {
  quote: () => import("../quote/app"),
  sharing: () => import("../sharing/app"),
  cases: () => import("../cases/app"),
  demo: () => import("../demo/app"),
};

const topbar = document.getElementById("topbar")!;
const main = document.getElementById("app")!;
const apps = new Map<Tool, { app: PackApp; el: HTMLElement }>();
let active: Tool | null = null;
let seq = 0;

async function get(tool: Tool) {
  let a = apps.get(tool);
  if (a) return a;
  const app = tool === "home" ? createHome() : (await loaders[tool]()).default();
  const el = document.createElement("section");
  el.className = "view view-" + tool;
  el.hidden = true;
  main.appendChild(el);
  app.mount(el);
  a = { app, el };
  apps.set(tool, a);
  return a;
}

async function route() {
  const r: Route = parse();
  if (r.hash !== location.hash && location.hash.startsWith("#/b")) history.replaceState(null, "", r.hash);   // old deck-builder link
  const my = ++seq;
  const a = await get(r.tool);
  if (my !== seq) return;                       // a newer navigation won
  if (active !== r.tool) {
    if (active) { const prev = apps.get(active)!; prev.app.hide?.(); prev.el.hidden = true; }
    a.el.hidden = false;
    active = r.tool;
    scrollTo(0, 0);
  }
  renderTopbar(topbar, r.tool);
  const t = DATA.pack.tools.find(x => x.id === r.tool);
  document.title = t ? `${tr(t.name)} · ${tr(DATA.pack.name)}` : tr(DATA.pack.name);
  a.app.show(r);
}

onLang(() => {
  for (const { app } of apps.values()) app.lang?.();
  if (active) renderTopbar(topbar, active);
  const t = DATA.pack.tools.find(x => x.id === active);
  document.title = t ? `${tr(t.name)} · ${tr(DATA.pack.name)}` : tr(DATA.pack.name);
});

addEventListener("keydown", e => {
  if (typing(e) || e.defaultPrevented) return;
  if (active && apps.get(active)!.app.key?.(e)) { e.preventDefault(); return; }
  if (e.key === "l" || e.key === "L") { toggleLang(); e.preventDefault(); }
});
addEventListener("hashchange", route);
route();
