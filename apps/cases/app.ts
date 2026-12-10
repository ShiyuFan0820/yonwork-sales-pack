// Cases: the internal view of the case library (brief §5.4). Same data and layout ideas as the public
// site (sources/yonyou-ai-cases/template/index.html): area tabs → card grid → case page with description,
// pain points, swimlane flow and Play Demo. Only the public tags are shown, as on the public site.
// Demos open on the library's public site in a new tab (pack.yaml → cases.public_url); nothing is copied.
import DATA, { type Case } from "virtual:pack";
import { getLang, L } from "../../packages/ui/lang";
import { esc } from "../../packages/ui/util";
import { visualSvg } from "../../packages/ui/visuals";
import type { PackApp } from "../shell/app";
import { go, type Route } from "../shell/router";
import "./cases.css";

const site = DATA.site;
const ST = Object.fromEntries(site.statuses.map((s, i) => [s.id, { ...s, order: i }]));
const DM = Object.fromEntries(site.domains.map(d => [d.id, d]));
const PUB = (s: string) => !!ST[s] && ST[s].public !== false;
const pick = (o: Record<string, any>, k: string) => (getLang() === "en" && o[k + "_en"]) || o[k] || "";
const C = (c: Case) => (getLang() === "en" ? c.en : c.zh);
const rank = (c: Case) => Math.min(...c.status.map(s => ST[s]?.order ?? 99));
const mine = (c: Case) => (!site.bold_owner || c.owner === site.bold_owner ? 1 : 0);
const byDomain = (id: string) => DATA.cases.filter(c => c.domain === id)
  .sort((a, b) => mine(b) - mine(a) || rank(a) - rank(b) || a.zh.title.localeCompare(b.zh.title, "zh"));
const AREAS = site.domains.filter(d => DATA.cases.some(c => c.domain === d.id));
const ALL = { id: "all", name: "全部", name_en: "All" };
const STATS = site.statuses.filter(s => s.public !== false && DATA.cases.some(c => c.status.includes(s.id)));

const U = () => getLang() === "en"
  ? { desc: "Scenario", pains: "Pain Points", flow: "Standard Process · Where AI Fits", ai: "AI step (YonWork)", manual: "Exception / later phase",
      lanes: ["User", "YonWork"], types: { decision: "Decision", exception: "Exception", future: "Next phase" } as Record<string, string>,
      industry: "Industry", systems: "Systems", play: "Play Demo", playbook: "Playbook", run: "Run the demo →", back: "All cases", clear: "Clear", none: "No use cases match this filter",
      prev: "Previous case", next: "Next case", publicSite: "Public library ↗" }
  : { desc: "场景描述", pains: "业务痛点", flow: "标准流程 · AI 介入点", ai: "AI 环节（YonWork）", manual: "例外 / 后续阶段",
      lanes: ["使用者", "YonWork"], types: { decision: "判断", exception: "例外", future: "后续阶段" } as Record<string, string>,
      industry: "行业", systems: "适用系统", play: "播放 Demo", playbook: "演示手册", run: "照手册演示 →", back: "全部案例", clear: "清除筛选", none: "当前筛选下没有场景",
      prev: "上一个", next: "下一个", publicSite: "公开案例库 ↗" };

const PLAY = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 0.5 L9.5 5 L1 9.5 z"/></svg>';
const tag = (sid: string, cls = "") => { const s = ST[sid]; return `<span class="tag dot ${cls}" style="--c:${s.color}" title="${esc(pick(s, "desc"))}">${esc(pick(s, "name"))}</span>`; };
const tags = (c: Case, cls = "") => c.status.filter(s => s !== "ready" && PUB(s)).sort((a, b) => ST[a].order - ST[b].order).map(s => tag(s, cls)).join("");

export default function createCases(): PackApp {
  let root: HTMLElement;
  const state = { domain: "all", sel: new Set<string>() };
  let current: Case | null = null;
  let animate = true;

  const shown = (c: Case) => !state.sel.size || c.status.some(s => state.sel.has(s));
  const visible = (id: string) => (id === "all" ? AREAS.flatMap(d => byDomain(d.id)) : byDomain(id)).filter(shown);
  const navList = (c: Case) => { const v = visible(state.domain); return v.some(x => x.id === c.id) ? v : byDomain(c.domain); };
  const listHash = () => `#/cases${state.domain === "all" ? "" : "?area=" + state.domain}`;

  function renderList() {
    const counts: Record<string, number> = {};
    (state.domain === "all" ? AREAS.flatMap(d => byDomain(d.id)) : byDomain(state.domain)).forEach(c => c.status.forEach(s => (counts[s] = (counts[s] || 0) + 1)));
    const list = visible(state.domain);
    root.innerHTML = `<div class="wrap page cs">
      <div class="cs-head"><div><div class="eyebrow">${L("Cases", "案例")}</div><h1 class="h-title">${esc(pick(site, "title"))}</h1>
        <p class="sub">${L("Browse use cases by area: what each one solves, the standard process, where AI fits, and the demo.", "按领域浏览场景：解决什么问题、标准流程、AI 在哪里介入，以及演示。")}</p></div>
        <a class="btn" href="${esc(DATA.pack.cases_public_url)}" target="_blank" rel="noopener" title="${L("The client-facing site", "面向客户的网站")}">${U().publicSite}</a></div>
      <div class="tabs" role="tablist">${[ALL, ...AREAS].map(d => `<button class="tab ${d.id === state.domain ? "on" : ""} ${visible(d.id).length ? "" : "zero"}" data-area="${d.id}" role="tab" aria-selected="${d.id === state.domain}">${esc(pick(d, "name"))}<small>${visible(d.id).length}</small></button>`).join("")}</div>
      <div class="cs-legend">${STATS.filter(s => counts[s.id] || state.sel.has(s.id)).map(s => `<button class="tag dot ${state.sel.has(s.id) ? "on" : state.sel.size ? "dim" : ""}" style="--c:${s.color}" title="${esc(pick(s, "desc"))}" data-st="${s.id}" aria-pressed="${state.sel.has(s.id)}">${esc(pick(s, "name"))} <span>${counts[s.id] || 0}</span></button>`).join("")}${state.sel.size ? `<button class="cs-clear" data-clear>${U().clear}</button>` : ""}</div>
      <div class="cs-grid ${animate ? "anim" : ""}">${list.length ? list.map((c, i) => `
        <a class="cs-card" href="#/cases/${encodeURIComponent(c.id)}" style="animation-delay:${Math.min(i, 12) * 40}ms">
          <div class="vis">${visualSvg(c.visual)}${DATA.playbooks.includes(c.id) ? `<span class="pbk">${U().playbook}</span>` : ""}${c.demo ? `<span class="demo" data-demo="${esc(c.demo.href)}" title="${U().play}" role="button" aria-label="${U().play}">${PLAY}</span>` : ""}</div>
          <div class="body">${state.domain === "all" ? `<div class="area">${esc(pick(DM[c.domain], "name"))}</div>` : ""}<h3>${esc(C(c).title)}</h3><div class="tags">${tags(c)}</div></div>
        </a>`).join("") : `<div class="cs-empty">${U().none}</div>`}</div>
    </div>`;
  }

  function renderCase(c: Case) {
    const t = C(c), u = U(), n = t.flow.length, LN: Record<string, number> = { user: 1, ai: 2, erp: 3 };
    const list = navList(c), i = list.findIndex(x => x.id === c.id);
    const prev = list[i - 1], next = list[i + 1];
    root.innerHTML = `<div class="wrap page cs-case ${getLang()}">
      <div class="cs-bar">
        <a class="btn" href="${listHash()}">← ${u.back}</a>
        <div class="crumb"><a href="#/cases?area=${c.domain}">${esc(pick(DM[c.domain], "name"))}</a> › <b>${esc(t.title)}</b></div>
        <div class="cs-nav"><a class="btn" ${prev ? `href="#/cases/${prev.id}"` : 'aria-disabled="true"'} title="${u.prev} (←)">‹</a><span class="num">${i + 1} / ${list.length}</span><a class="btn" ${next ? `href="#/cases/${next.id}"` : 'aria-disabled="true"'} title="${u.next} (→)">›</a></div>
      </div>
      <div class="c-head">
        <div><h1>${esc(t.title)} ${tags(c, "lg")}${c.demo ? `<a class="play-btn" href="${esc(c.demo.href)}" target="_blank" rel="noopener">${PLAY}${u.play}</a>` : ""}${DATA.playbooks.includes(c.id) ? `<a class="run-btn" href="#/demo/${esc(c.id)}">${u.run}</a>` : ""}</h1><div class="c-sum">${esc(t.summary)}</div></div>
        <div class="c-meta">${t.industry || c.zh.industry ? `<span>${u.industry} <b>${esc(t.industry || c.zh.industry)}</b></span>` : ""}${c.systems.length ? `<span>${u.systems} <b>${c.systems.join(" · ")}</b></span>` : ""}</div>
      </div>
      <div class="c-mid">
        <div class="box c-box"><div class="h">${u.desc}</div><div class="desc">${esc(t.description)}</div></div>
        <div class="box c-box"><div class="h">${u.pains}</div>
          <div class="pains" style="--n:${t.pain_points.length}">${t.pain_points.map((p, k) => `<div class="pain"><div class="pt"><span class="pn">${k + 1}</span><b>${esc(p.title)}</b></div><span>${esc(p.detail)}</span></div>`).join("")}</div></div>
      </div>
      <div class="box c-box c-flow">
        <div class="h"><span>${u.flow}</span><span class="lg"><span><i class="k-ai"></i>${u.ai}</span><span><i class="k-ex"></i>${u.manual}</span></span></div>
        <div class="flow-scroll"><div class="flow" style="grid-template-columns:var(--lane-w) repeat(${n},minmax(var(--col),1fr));min-width:calc(var(--lane-w) + ${n} * (var(--col) + var(--gap)))" data-minw="calc(var(--lane-w) + ${n} * (var(--col) + var(--gap)))">
          ${["user", "ai", "erp"].map((l, r) => `<div class="lane-bg ${l}" style="grid-row:${r + 1}"></div><div class="lane-lbl ${l}" style="grid-row:${r + 1}">${esc(r < 2 ? u.lanes[r] : c.system || "ERP")}</div>`).join("")}
          ${t.flow.map((f, k) => `<div class="node ${f.lane} ${f.type || ""}" data-lane="${f.lane}" style="grid-row:${LN[f.lane]};grid-column:${k + 2};animation-delay:${animate ? k * 60 : 0}ms">
            <div class="nd"><span class="top"><span class="i">${k + 1}</span>${f.edge ? `<span class="edge" title="${esc(f.edge)}">${esc(f.edge)}</span>` : ""}</span>${f.type && u.types[f.type] ? `<span class="chip">${u.types[f.type]}</span>` : ""}<b>${esc(f.step)}</b>${f.note ? `<small>${esc(f.note)}</small>` : ""}</div></div>`).join("")}
          <svg class="links" aria-hidden="true"></svg>
        </div></div>
      </div>
    </div>`;
    requestAnimationFrame(drawLinks);
    document.fonts?.ready.then(() => { if (!root.hidden) drawLinks(); });
  }

  // Swimlane connectors, measured from the real layout (same as the library).
  function drawLinks() {
    root.querySelectorAll<HTMLElement>(".flow").forEach(fl => {
      const svg = fl.querySelector("svg.links"); if (!svg) return;
      // Widen the diagram only when a step's number + incoming-arrow label really doesn't fit its box (measured, not guessed).
      fl.style.minWidth = fl.dataset.minw!;
      const n = fl.querySelectorAll(".nd").length;
      const short = Math.max(0, ...[...fl.querySelectorAll<HTMLElement>(".nd")].map(d => {
        const top = d.querySelector<HTMLElement>(".top"); return top ? top.offsetLeft + top.scrollWidth + 2 - d.clientWidth : 0; }));
      if (short > 0) fl.style.minWidth = Math.ceil(fl.offsetWidth + short * n) + "px";
      // When the diagram is wider than its card, show the scrollbar and fade the right edge so hidden steps are obvious.
      const sc = fl.parentElement!;
      const edge = () => sc.classList.toggle("more", sc.scrollLeft + sc.clientWidth < sc.scrollWidth - 2);
      sc.onscroll = edge; requestAnimationFrame(edge); setTimeout(edge, 900);
      if (!sc.dataset.ro) { sc.dataset.ro = "1"; const ro = new ResizeObserver(() => sc.onscroll?.(new Event("scroll"))); ro.observe(sc); ro.observe(fl); }
      const nodes = [...fl.querySelectorAll<HTMLElement>(".node")].map(n => {
        const d = n.querySelector<HTMLElement>(".nd")!;
        return { x: n.offsetLeft, y: n.offsetTop + d.offsetTop, w: n.offsetWidth, h: d.offsetHeight, lane: n.dataset.lane,
          dash: n.classList.contains("exception") || n.classList.contains("future") };
      });
      let out = `<defs><marker id="cs-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="var(--link-line)"/></marker>
        <marker id="cs-ahh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="var(--brand)"/></marker></defs>`;
      for (let k = 1; k < nodes.length; k++) {
        const a = nodes[k - 1], b = nodes[k], hot = b.lane === "user";
        const ay = a.y + a.h / 2, by = b.y + b.h / 2, ax = a.x + a.w, bx = b.x - 2, mx = (ax + bx) / 2;
        const d = Math.abs(ay - by) < 2 ? `M${ax},${ay} H${bx}` : `M${ax},${ay} H${mx} V${by} H${bx}`;
        out += `<path class="${hot ? "hot" : ""} ${b.dash ? "dash" : ""}" d="${d}" marker-end="url(#${hot ? "cs-ahh" : "cs-ah"})"/>`;
      }
      svg.innerHTML = out;
    });
  }

  function render() {
    if (current) renderCase(current); else renderList();
  }

  return {
    mount(el) {
      root = el;
      root.addEventListener("click", e => {
        const t = e.target as HTMLElement;
        const demo = t.closest<HTMLElement>("[data-demo]");
        if (demo) { e.preventDefault(); e.stopPropagation(); window.open(demo.dataset.demo, "_blank", "noopener"); return; }
        const area = t.closest<HTMLElement>("[data-area]");
        if (area) { go(area.dataset.area === "all" ? "#/cases" : `#/cases?area=${area.dataset.area}`); return; }
        const st = t.closest<HTMLElement>("[data-st]");
        if (st) {
          const id = st.dataset.st!;
          state.sel.has(id) ? state.sel.delete(id) : state.sel.add(id);
          if (!visible(state.domain).length) { const d = [ALL, ...AREAS].find(x => visible(x.id).length); if (d) state.domain = d.id; }
          animate = false; renderList(); return;
        }
        if (t.closest("[data-clear]")) { state.sel.clear(); animate = false; renderList(); }
      });
      addEventListener("resize", () => { if (!root.hidden && current) drawLinks(); });
    },
    show(r: Route) {
      const id = r.path[0];
      const c = id ? DATA.cases.find(x => x.id === id) : undefined;
      const area = r.query.get("area");
      if (c) { if (state.domain !== "all") state.domain = c.domain; }
      else state.domain = area && AREAS.some(d => d.id === area) ? area : "all";
      const changed = current !== (c || null);
      current = c || null;
      animate = true;
      render();
      if (changed) scrollTo(0, 0);
    },
    lang() { animate = false; render(); },
    key(e) {
      if (!current) return false;
      const list = navList(current), i = list.findIndex(x => x.id === current!.id);
      if (e.key === "ArrowRight" && list[i + 1]) { go("#/cases/" + list[i + 1].id); return true; }
      if (e.key === "ArrowLeft" && list[i - 1]) { go("#/cases/" + list[i - 1].id); return true; }
      if (e.key === "Escape") { go(listHash()); return true; }
      return false;
    },
  };
}
