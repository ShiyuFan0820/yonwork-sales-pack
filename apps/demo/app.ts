// Demo · 演示 (round 2 §F.5): hands-on demo playbooks from the AI Sales Kit, internal only.
//   #/demo         Before you start (Sign in, Know YonWork) + playbook grid with search and an area filter
//   #/demo/login   Sign in to YonWork          #/demo/tour   Know YonWork (agents vs skills, the 7 screens)
//   #/demo/<id>    one playbook (the case id from the library)
// Content: apps/demo/content/*.yaml (imported by scripts/import_kit.mjs). Nothing here is ever linked from a client deck.
import DATA from "virtual:pack";
import DEMO from "virtual:demo";
import { getLang } from "../../packages/ui/lang";
import { esc, toast } from "../../packages/ui/util";
import { visualSvg } from "../../packages/ui/visuals";
import type { PackApp } from "../shell/app";
import { go, type Route } from "../shell/router";
import "./demo.css";

const IMG = import.meta.glob("./assets/**/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const img = (p: string) => IMG["./" + p] || "";
const FILE = import.meta.glob("./assets/**/*.pdf", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
type Txt = { en: string; zh: string } | string | undefined | null;
const zh = () => getLang() === "zh";
const tx = (v: Txt) => (v == null ? "" : typeof v === "string" ? v : zh() ? v.zh || v.en : v.en || v.zh);
/** escape, then the kit's light markup: **bold** and `code` */
const md = (v: Txt) => esc(tx(v)).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
const L = (en: string, z: string) => (zh() ? z : en);
const caseOf = (id: string) => DATA.cases.find(c => c.id === id);
const domainName = (id: string) => { const d = (DEMO.intro.domains || []).find((x: any) => x.id === id); return d ? tx(d.name) : id; };

export default function createDemo(): PackApp {
  let root: HTMLElement, route: Route | null = null, q = "", area = "";
  const PB = DEMO.playbooks;

  const crumb = (here: string) => `<nav class="dm-crumb"><a href="#/demo">${L("Demo", "演示")}</a><span>›</span><b>${esc(here)}</b></nav>`;
  const shot = (s: any) => `<figure class="dm-shot"><button class="dm-zoom" data-img="${esc(img(s.img))}" data-cap="${esc(tx(s.cap))}" aria-label="${esc(L("Enlarge", "放大"))}"><img src="${esc(img(s.img))}" alt="${esc(tx(s.cap))}"></button>${s.cap ? `<figcaption>${md(s.cap)}</figcaption>` : ""}</figure>`;
  const list = (items: Txt[]) => `<ul class="dm-ul">${(items || []).map(x => `<li>${md(x)}</li>`).join("")}</ul>`;

  function home() {
    const ql = q.trim().toLowerCase();
    const shown = PB.filter(p => (!area || p.domain === area) &&
      (!ql || [p.id, tx(p.title), tx(p.summary), p.title?.en, p.title?.zh].join(" ").toLowerCase().includes(ql)));
    const areas = [...new Set(PB.map(p => p.domain))];
    const I = DEMO.intro;
    const before = [["login", I.login, L("Sign in to YonWork", "登录 YonWork"), "1"], ["tour", I.tour, L("Know YonWork", "认识 YonWork"), "2"]].map(([k, d, t, n]: any) =>
      `<a class="dm-before${d.card ? " wide" : ""}" href="#/demo/${k}"><div class="ph${d.card ? " fit" : ""}"><img src="${esc(img(d.card || d.cover))}" alt="" loading="lazy"></div><div class="b"><span class="n">${n}</span><h3>${esc(t)}</h3><p>${md(d.one)}</p></div></a>`).join("");
    const cards = shown.map(p => {
      const c = caseOf(p.id), m = p.meta || {};
      return `<a class="dm-card" href="#/demo/${esc(p.id)}"><div class="vis">${c ? visualSvg(c.visual) : ""}</div><div class="b">
        <span class="area">${esc(domainName(p.domain))}</span><h3>${esc(tx(p.title))}</h3><p>${md(p.summary)}</p>
        <div class="meta"><span>${esc(L("Tenant", "租户"))} <b>${esc(tx(m.tenant))}</b></span>${tx(m.au) ? `<span>AU <b>${esc(tx(m.au))}</b></span>` : ""}</div></div></a>`;
    }).join("");
    return `<div class="wrap page dm">
      <header class="dm-head"><div class="eyebrow">${L("Demo", "演示")}</div><h1 class="h-title">${L("Sign in, learn YonWork, run a playbook live", "登录、认识 YonWork、照手册现场演示")}</h1>
        <p class="sub">${L("Internal: tenants, setup paths and contacts are for the sales team only. Never share this page with a client.", "内部资料：租户、配置路径和联系人仅供销售团队使用，请勿发给客户。")}</p></header>
      <h2 class="dm-h2">${L("Before you start", "开始之前")}</h2><div class="dm-befores">${before}</div>
      <div class="dm-bar"><h2 class="dm-h2">${L("Playbooks", "演示手册")} <small class="num">${shown.length}</small></h2>
        <input class="dm-search" type="search" placeholder="${esc(L("Search playbooks", "搜索手册"))}" value="${esc(q)}" aria-label="${esc(L("Search playbooks", "搜索手册"))}">
        <div class="seg">${["", ...areas].map(a => `<button data-area="${esc(a)}" class="${a === area ? "on" : ""}">${esc(a ? domainName(a) : L("All", "全部"))}</button>`).join("")}</div></div>
      ${cards ? `<div class="dm-grid">${cards}</div>` : `<p class="sub">${L("No playbook matches.", "没有符合条件的手册。")}</p>`}
    </div>`;
  }

  function login() {
    const d = DEMO.intro.login;
    return `<div class="wrap page dm">${crumb(L("Sign in to YonWork", "登录 YonWork"))}
      <header class="dm-head"><h1 class="h-title">${L("Sign in to YonWork", "登录 YonWork")}</h1><p class="lede">${md(d.one)}</p></header>
      <div class="dm-cover">${shot({ img: d.cover })}</div>
      <ol class="dm-steps">${d.steps.map((s: any, i: number) => `<li><span class="n">${i + 1}</span><p>${md(s.text)}</p>${shot({ img: s.img })}</li>`).join("")}</ol>
      <div class="dm-next"><a class="btn primary" href="#/demo/tour">${L("Next: Know YonWork →", "下一步：认识 YonWork →")}</a></div></div>`;
  }

  function tour() {
    const d = DEMO.intro.tour, c = d.concepts;
    return `<div class="wrap page dm">${crumb(L("Know YonWork", "认识 YonWork"))}
      <header class="dm-head"><h1 class="h-title">${L("Know YonWork", "认识 YonWork")}</h1><p class="lede">${md(d.one)}</p></header>
      <section class="dm-sec"><h2 class="dm-h2">${md(c.title)}</h2><div class="dm-two">${c.items.map((it: any) => `<div class="dm-box"><h3>${md(it.name)}</h3><p>${md(it.what)}</p><p class="eg">${md(it.eg)}</p></div>`).join("")}</div>
        <p class="dm-take">${md(c.note)}</p></section>
      <section class="dm-sec"><h2 class="dm-h2">${md(d.pagesTitle)}</h2>${d.pages.map((p: any, i: number) => `
        <article class="dm-screen"><div class="t"><span class="n">${i + 1}</span><div><h3>${md(p.name)}${p.label && p.label !== tx(p.name) ? ` <small>${esc(p.label)}</small>` : ""}</h3><p>${md(p.one)}</p></div></div>
          <div class="shots">${(p.shots || []).map(shot).join("")}</div></article>`).join("")}</section>
      <div class="dm-next"><a class="btn primary" href="#/demo">${L("Pick a playbook →", "选择演示手册 →")}</a></div></div>`;
  }

  function playbook(id: string) {
    const i = PB.findIndex(p => p.id === id), p = PB[i];
    if (!p) return `<div class="wrap page dm">${crumb("?")}<p class="sub">${L("No playbook for this case yet.", "这个场景还没有演示手册。")}</p></div>`;
    const m = p.meta || {}, prev = PB[i - 1], next = PB[i + 1];
    const meta = [[L("YonWork skill", "YonWork 技能"), m.skill], [L("Tenant", "租户"), m.tenant], [L("Response time", "响应时间"), m.time], ["AU", m.au]].filter(x => x[1])
      .map(([k, v]) => `<div><span>${esc(k as string)}</span><b>${md(v)}</b></div>`).join("");
    const table = (t: any) => t ? `<div class="dm-tw"><table class="dm-table"><thead><tr>${t.head.map((h: Txt) => `<th>${md(h)}</th>`).join("")}</tr></thead>
      <tbody>${t.rows.map((r: Txt[]) => `<tr>${r.map(c => `<td>${md(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";
    const files = (f: any[]) => f?.length ? `<p class="dm-files">${f.map(x => `<a class="btn sm" href="${esc(FILE["./" + x.path] || "")}" download>${md(x.name)}</a>`).join(" ")}</p>` : "";
    let step = 0; // untagged prompts are numbered 1, 2, 3…; a tagged one (e.g. ↳) doesn't use up a number
    const prompts = (p.prompts || []).map((x: any) => {
      const copy = x.copy !== false;
      return `<li class="dm-prompt${copy ? "" : " nocopy"}"><span class="tag">${esc(x.tag || String(++step))}</span>
        <div class="txt"><p class="say">${md(x.text)}</p>${x.expect ? `<p class="exp"><b>${L("Expected", "预期结果")}</b> ${md(x.expect)}</p>` : ""}</div>
        ${copy ? `<button class="btn sm dm-copy" data-copy="${esc(tx(x.text))}">${L("Copy", "复制")}</button>` : ""}</li>`;
    }).join("");
    const extra = (p.extra || []).map((e: any) => `<section class="dm-sec dm-extra"><h2 class="dm-h2">${md(e.title)}</h2>${list(e.points)}
      ${e.code ? `<div class="dm-code"><pre><code>${esc(e.code)}</code></pre><button class="btn sm dm-copy" data-copy="${esc(e.code)}">${L("Copy", "复制")}</button></div>` : ""}</section>`).join("");
    return `<div class="wrap page dm">${crumb(tx(p.title))}
      <header class="dm-head pb"><div><div class="eyebrow">${esc(domainName(p.domain))} · ${L("Playbook", "演示手册")}</div><h1 class="h-title">${esc(tx(p.title))}</h1><p class="lede">${md(p.summary)}</p></div>
        <a class="btn" href="#/cases/${esc(p.id)}">${L("See this case ↗", "查看此场景 ↗")}</a></header>
      <div class="dm-meta">${meta}</div>
      ${p.alert ? `<p class="dm-alert">${md(p.alert)}</p>` : ""}
      <section class="dm-sec"><h2 class="dm-h2">${L("Before the demo", "演示前准备")}</h2>${list(p.prep)}</section>
      <section class="dm-sec dm-three">
        <div class="dm-box"><h3>${L("Context", "业务背景")}</h3>${list(p.context)}</div>
        <div class="dm-box"><h3>${L("Pain", "痛点")}</h3>${list(p.pain)}</div>
        <div class="dm-box ai"><h3>${L("What AI does", "AI 做什么")}</h3>${list(p.ai)}</div></section>
      ${p.data ? `<section class="dm-sec"><h2 class="dm-h2">${L("Demo data", "演示数据")}</h2>${list(p.data.notes)}${table(p.data.table)}${files(p.data.files)}</section>` : ""}
      <section class="dm-sec"><h2 class="dm-h2">${L("Copy & paste", "复制粘贴")}</h2><ol class="dm-prompts">${prompts}</ol></section>
      ${p.au ? `<section class="dm-sec"><h2 class="dm-h2">${md(p.au.title)}</h2>${table(p.au)}</section>` : ""}
      ${extra}
      ${(p.shots || []).length ? `<section class="dm-sec"><h2 class="dm-h2">${L("What the result looks like", "结果是什么样")}</h2><div class="shots">${p.shots.map(shot).join("")}</div></section>` : ""}
      <nav class="dm-pn">${prev ? `<a class="btn" href="#/demo/${esc(prev.id)}">‹ ${esc(tx(prev.title))}</a>` : "<span></span>"}${next ? `<a class="btn" href="#/demo/${esc(next.id)}">${esc(tx(next.title))} ›</a>` : ""}</nav>
      ${p.updated ? `<p class="dm-upd">${L("Updated", "更新于")} ${esc(p.updated)}</p>` : ""}</div>`;
  }

  function render() {
    const v = route?.path[0] || "";
    root.innerHTML = (v === "" ? home() : v === "login" ? login() : v === "tour" ? tour() : playbook(v)) +
      `<div class="dm-lb" hidden role="dialog" aria-modal="true"><figure><img alt=""><figcaption></figcaption></figure><button class="btn sm" data-close>${L("Close", "关闭")}</button></div>`;
  }
  const lb = () => root.querySelector<HTMLElement>(".dm-lb")!;
  return {
    mount(el) {
      root = el;
      el.addEventListener("input", e => {
        const s = e.target as HTMLInputElement; if (!s.classList.contains("dm-search")) return;
        q = s.value; render(); const n = root.querySelector<HTMLInputElement>(".dm-search")!; n.focus(); n.setSelectionRange(q.length, q.length);
      });
      el.addEventListener("click", e => {
        const t = e.target as HTMLElement;
        const a = t.closest<HTMLElement>("[data-area]"); if (a) { area = a.dataset.area || ""; render(); return; }
        const c = t.closest<HTMLElement>("[data-copy]");
        if (c) { const v = c.dataset.copy || ""; (navigator.clipboard?.writeText(v) || Promise.reject()).then(() => toast(L("Copied", "已复制")), () => prompt(L("Copy", "复制"), v)); return; }
        const z = t.closest<HTMLElement>(".dm-zoom");
        if (z) { const l = lb(); l.querySelector("img")!.src = z.dataset.img!; l.querySelector("figcaption")!.textContent = z.dataset.cap || ""; l.hidden = false; return; }
        if (t.closest("[data-close]") || t === lb()) lb().hidden = true;
      });
    },
    show(r) { route = r; render(); },
    lang: () => render(),
    key(e) {
      if (e.key === "Escape" && !lb().hidden) { lb().hidden = true; return true; }
      const v = route?.path[0] || "";
      const i = PB.findIndex(p => p.id === v);
      if (i >= 0 && e.key === "ArrowRight" && PB[i + 1]) { go("#/demo/" + PB[i + 1].id); return true; }
      if (i >= 0 && e.key === "ArrowLeft" && PB[i - 1]) { go("#/demo/" + PB[i - 1].id); return true; }
      return false;
    },
  };
}
