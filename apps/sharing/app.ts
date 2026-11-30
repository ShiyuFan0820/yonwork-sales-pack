// Sharing (brief §5.3, §5.5.2): packages → depth → optional client name → topics → preview and export.
// Everything stays in this browser: the client name is only ever written into the deck, the file name and
// (when the user copies it) the builder link. No network requests.
import C from "virtual:sharing";
import { getLang, setLang, type Lang } from "../../packages/ui/lang";
import { esc, toast } from "../../packages/ui/util";
import type { PackApp } from "../shell/app";
import type { Route } from "../shell/router";
import { YW, loadPptx } from "./kit";
import * as M from "./model";
import { createReview } from "./review";
import "./sharing.css";

const SEC_COL: Record<string, string> = { frame: "#9A9A9A", basics: "#E60012", value: "#B45309", build: "#2563EB", numbers: "#16A34A",
  control: "#7C3AED", run: "#0891B2", measure: "#DB2777", start: "#2D2D2D" };
const RECENT = "ywsp-sharing-recent", MAX_RECENT = 8;

export default function createSharing(): PackApp {
  let root: HTMLElement, builder: HTMLElement, reviewEl: HTMLElement;
  const st = M.newState();
  M.applyDefaults(st);
  let slide = 0, last: any = null, rt = 0, booted = false, view: "builder" | "review" = "builder", showWaiting = false;
  const fill = (str: string, o: Record<string, string | number>) => str.replace(/\{(\w+)\}/g, (_, k) => String(o[k] ?? ""));
  const review = createReview();
  const lang = () => getLang() as Lang;
  const t = (key: string) => { const [g, k] = key.split("."); const v = C.i18n[g]?.[k]; return v ? (lang() === "zh" ? v.zh : v.en) : key; };
  const title = (id: string) => YW.title(id, lang());
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => builder.querySelector<T>("#sh-" + id)!;
  const mins = (n: number) => String(Math.round(n * 10) / 10);
  const cfg = (still = false) => Object.assign(M.deckCfg(st, lang(), YW.today()), { still });

  /* ───────── skeleton ───────── */
  function skeleton() {
    builder.innerHTML = `<div class="wrap page sh">
      <header class="sh-head"><div><div class="eyebrow" data-t="top.title"></div><h1 class="h-title" data-t="top.sub"></h1></div>
        <a class="btn" id="sh-review" href="#/sharing/review"><span data-t="top.review"></span> <span class="n" id="sh-nrev"></span></a></header>
      <div class="sh-grid">
        <div class="sh-left">
          <section class="step"><h2><b>1</b><span data-t="steps.room"></span></h2><p class="hint" data-t="steps.room_hint"></p><div id="sh-pkgs" class="pkgs" role="group"></div><div id="sh-honest" class="honest"></div></section>
          <section class="step"><h2><b>2</b><span data-t="steps.depth"></span></h2><div class="seg depth" id="sh-depth" role="radiogroup"></div></section>
          <section class="step"><h2><b>3</b><span data-t="steps.client"></span></h2>
            <input id="sh-client" class="field" maxlength="60" autocomplete="off" spellcheck="false">
            <p class="hint"><span data-t="client.privacy"></span> <span data-t="client.generic"></span></p></section>
          <section class="step"><h2><b>4</b><span data-t="steps.topics"></span><button class="link wtoggle" id="sh-wtoggle" hidden></button></h2><div id="sh-timebar" class="timebar"></div><div id="sh-topics" class="topics"></div></section>
        </div>
        <aside class="sh-right">
          <section class="step pv"><h2><b>5</b><span data-t="steps.export"></span></h2>
            <div class="pv-frame" id="sh-frame"><iframe id="sh-pv" title="Preview" tabindex="-1"></iframe></div>
            <div class="pv-nav"><button class="btn sm" id="sh-prev" aria-label="Previous">‹</button><span class="num" id="sh-pg"></span><span class="pgt" id="sh-pgt"></span><button class="btn sm" id="sh-big" data-t="export.larger"></button><button class="btn sm" id="sh-next" aria-label="Next">›</button></div>
            <div class="strip" id="sh-strip"></div>
            <div class="exports">
              <button class="btn primary" id="sh-pptx" data-t="export.pptx"></button>
              <button class="btn" id="sh-html" data-t="export.html"></button>
              <button class="btn" id="sh-present" data-t="export.present"></button>
              <button class="btn" id="sh-link" data-t="export.link"></button>
            </div>
            <p class="hint warn" id="sh-out" hidden></p>
          </section>
          <section class="step recent"><div class="rh"><h3 data-t="recent.title"></h3><button class="link" id="sh-rclear" data-t="recent.clear"></button></div><ul id="sh-recent"></ul></section>
        </aside>
      </div>
      <div class="thumb" id="sh-thumb" aria-hidden="true"><iframe tabindex="-1" title=""></iframe></div>
      <div class="modal" id="sh-modal" hidden role="dialog" aria-modal="true"><div class="m-in"><div class="m-frame" id="sh-mframe"><iframe id="sh-mpv" title="Preview" tabindex="-1"></iframe></div>
        <div class="m-nav"><button class="btn sm" id="sh-mprev" aria-label="Previous">‹</button><span class="num" id="sh-mpg"></span><button class="btn sm" id="sh-mnext" aria-label="Next">›</button><button class="btn sm" id="sh-mclose" data-t="export.close"></button></div></div></div>
    </div>`;
    wire();
  }

  /* ───────── painting ───────── */
  function paintText() {
    builder.querySelectorAll<HTMLElement>("[data-t]").forEach(el => { el.textContent = t(el.dataset.t!); });
    $<HTMLInputElement>("client").placeholder = t("client.placeholder");
    $("link").title = t("export.link_tip");
    const n = Object.values(C.modules).filter(m => !m.exportable).length;
    $("nrev").textContent = n ? String(n) : "";
  }
  function paintPkgs() {
    $("pkgs").innerHTML = Object.entries(C.site.packages).map(([k, p]) => {
      const on = st.packages.includes(k), s = M.packageStats(k), i = st.packages.indexOf(k);
      const line = (d: "overview" | "detailed") => `<span class="${st.depth === d ? "cur" : ""}"><i>${t("depth." + d)}</i><em><b class="num">${s[d].slides}</b> ${t("pkg.slides")} · ~${s[d].minutes} ${t("pkg.min")}</em></span>`;
      const wait = s[st.depth].waiting;
      return `<button class="pkg${on ? " on" : ""}" data-p="${k}" role="checkbox" aria-checked="${on}">
        <span class="k">${esc(p.key)}</span>${on && st.packages.length > 1 ? `<span class="ord">${i + 1}</span>` : ""}
        <b>${esc(lang() === "zh" ? p.name.zh : p.name.en)}</b><span class="d">${esc(lang() === "zh" ? p.blurb.zh : p.blurb.en)}</span>
        <span class="len">${line("overview")}${line("detailed")}</span>
        ${wait ? `<span class="wait">+${wait} ${t("pkg.waiting")}</span>` : ""}</button>`;
    }).join("");
    $("depth").innerHTML = (["overview", "detailed"] as const).map(d =>
      `<button data-d="${d}" class="${st.depth === d ? "on" : ""}" role="radio" aria-checked="${st.depth === d}"><b>${t("depth." + d)}</b><small>${t("depth." + d + "_d")}</small></button>`).join("");
  }
  /* §G.6: what this deck really covers, per package, with a stacked bar by section */
  function paintHonest() {
    const sh = M.shares(st), sel = M.selection(st), P = pts(), pk = (k: string) => C.site.packages[k].name[lang()];
    const n = sel.main.length + M.FRAME.length;
    const parts = st.packages.map(k => `<b class="num">${sh.per[k].own}</b> ${esc(pk(k))} ${t("pkg.topics_of")}`).concat(`<b class="num">${sh.shared}</b> ${t("pkg.shared")}`);
    const bar = sel.main.map(id => `<i style="background:${SEC_COL[P.get(id)?.sec || C.modules[id].section]}" title="${esc(title(id))}"></i>`).join("");
    let warn = "";
    for (const k of st.packages) {
      const x = sh.per[k]; if (x.ok) continue;
      warn += `<p class="low">${esc(fill(t("pkg.low_share"), { own: x.own, total: x.total, pkg: pk(k) }))} ` +
        (x.waiting ? `${esc(fill(t("pkg.low_waiting"), { n: x.waiting, pkg: pk(k) }))} <a href="#/sharing/review?p=${k}">${t("pkg.open_review")} →</a>` : esc(fill(t("pkg.low_more"), { pkg: pk(k) }))) + `</p>`;
    }
    $("honest").innerHTML = `<div class="h-line"><span>${t("pkg.this_deck")}: <b class="num">${n}</b> ${t("pkg.slides")} · ${parts.join(" · ")}</span></div><div class="h-bar">${bar}</div>${warn}`;
  }

  const pts = () => M.points(st);
  function rowHtml(id: string, sec: string, P: Map<string, M.Point>) {
    const m = C.modules[id], p = P.get(id), pinned = M.FRAME.includes(id), draft = !m.exportable, on = (st.on.has(id) && !draft) || pinned;
    let tags = "";
    if (pinned) tags += `<span class="tg pin">${t("topics.pinned")}</span>`;
    if (p && p.depth === "detail") tags += `<span class="tg dep">${t("topics.detail")}</span>`;
    if (m.origin === "proposed") tags += `<span class="tg draft" title="${esc(t("topics.draft_tip"))}">${t("topics.draft")}</span>`;
    if (m.confirm) tags += `<span class="tg confirm" title="${esc(t("topics.confirm_tip"))}">${t("topics.confirm")}</span>`;
    if (lang() === "zh" && m.zh_status !== "reviewed") tags += `<span class="tg zh">${t("topics.zh_draft")}</span>`;
    if (m.stale.length) tags += `<span class="tg stale" title="${esc(t("topics.stale_tip"))}">${t("topics.stale")}</span>`;
    if (st.apx.has(id) && on) tags += `<span class="tg apxt">${t("topics.in_appendix")}</span>`;
    const from = (p?.from || []).filter(f => f !== "shared").map(f => `<i title="${esc(t("topics.from"))}: ${esc(C.site.packages[f].name[lang()])}">${esc(C.site.packages[f].key)}</i>`).join("");
    const canMove = sec !== "frame";
    return `<div class="row${on ? "" : " off"}${draft ? " is-draft" : ""}" data-id="${esc(id)}" data-sec="${sec}"${canMove ? ' draggable="true"' : ""}>
      <span class="grip${canMove ? "" : " no"}" title="${esc(t("topics.drag"))}" aria-hidden="true">⋮⋮</span>
      <input type="checkbox" aria-label="${esc(title(id))}"${on ? " checked" : ""}${pinned || draft ? " disabled" : ""}>
      <div class="tt"><span class="nm">${esc(title(id))}</span><span class="tags">${tags}</span></div>
      <div class="r"><span class="from">${from}</span><span class="min num">${mins(m.minutes)} ${t("pkg.min")}</span>
        ${canMove ? `<button class="ic dots" data-menu aria-label="${esc(t("topics.menu"))}" title="${esc(t("topics.menu"))}">⋯</button><span class="ctl"><span class="mv"><button class="ic" data-mv="-1" aria-label="${esc(t("topics.up"))}" title="${esc(t("topics.up"))}">↑</button><button class="ic" data-mv="1" aria-label="${esc(t("topics.down"))}" title="${esc(t("topics.down"))}">↓</button></span>
        <button class="apx${st.apx.has(id) ? " on" : ""}"${on ? "" : " disabled"} aria-pressed="${st.apx.has(id)}">${st.apx.has(id) ? t("topics.in_appendix") : t("topics.appendix")}</button></span>` : ""}</div></div>`;
  }
  const openSecs: Record<string, boolean> = { frame: false };
  function paintTopics() {
    const P = pts();
    const nWait = Object.values(st.order).flat().filter(id => !C.modules[id].exportable).length;
    const wt = $("wtoggle"); wt.hidden = !nWait; wt.textContent = fill(t(showWaiting ? "topics.hide_waiting" : "topics.show_waiting"), { n: nWait });
    let h = "";
    for (const sec of ["frame", ...M.SECTIONS]) {
      const ids = (st.order[sec] || []).filter(id => showWaiting || C.modules[id].exportable);
      if (!ids.length) continue;
      const n = ids.filter(id => (st.on.has(id) && C.modules[id].exportable) || M.FRAME.includes(id)).length;
      const name = sec === "frame" ? t("topics.frame") : C.site.sections[sec][lang()];
      h += `<details class="sec" data-sec="${sec}"${openSecs[sec] !== false ? " open" : ""}><summary><span class="dot" style="background:${SEC_COL[sec]}"></span>${esc(name)}<span class="meta num">${n} / ${ids.length}</span></summary>
        <div class="rows">${ids.map(id => rowHtml(id, sec, P)).join("")}</div></details>`;
    }
    $("topics").innerHTML = h;
  }
  function paintTime() {
    const s = M.selection(st), all = [...M.FRAME_FIRST, ...s.main, M.FRAME_LAST];
    const P = pts(), by: Record<string, number> = {};
    let total = 0;
    for (const id of all) { const sec = M.FRAME.includes(id) ? "frame" : P.get(id)?.sec || C.modules[id].section; by[sec] = (by[sec] || 0) + C.modules[id].minutes; total += C.modules[id].minutes; }
    const ref = M.newState(); ref.packages = st.packages.slice(); ref.depth = st.depth; M.applyDefaults(ref);
    const target = [...M.FRAME_FIRST, ...M.selection(ref).main, M.FRAME_LAST].reduce((a, id) => a + C.modules[id].minutes, 0);
    const cls = total > target * 1.25 ? "red" : total > target * 1.1 ? "amber" : total >= target * 0.9 ? "ok" : "under";
    const scale = Math.max(total, target) * 1.08;
    let segs = "", legend = "";
    for (const sec of ["frame", ...M.SECTIONS]) {
      if (!by[sec]) continue;
      const nm = sec === "frame" ? t("topics.frame") : C.site.sections[sec][lang()];
      segs += `<div class="seg" style="width:${by[sec] / scale * 100}%;background:${SEC_COL[sec]}" title="${esc(nm)}: ${mins(by[sec])}"></div>`;
      legend += `<span style="--c:${SEC_COL[sec]}">${esc(nm)} ${mins(by[sec])}</span>`;
    }
    const status = cls === "red" || cls === "amber" ? t("time.over") : cls === "ok" ? t("time.ok") : t("time.under");
    const tb = $("timebar");
    tb.className = "timebar " + cls;
    tb.innerHTML = `<div class="lbl2">${t("time.label")} <b class="num">${mins(total)}</b> ${t("time.of")} <span class="num">${mins(target)} ${t("pkg.min")}</span> ${t("time.target")}<span class="st">${status}</span></div>
      <div class="track">${segs}<div class="target" style="left:${target / scale * 100}%"></div></div><div class="legend">${legend}</div>`;
    paintHonest();
    const w = M.waiting(st), out = $("out");
    out.hidden = !w;
    out.textContent = w ? `${w} ${t("export.drafts_out")}` : "";
  }

  /* ───────── preview ───────── */
  function fitPreview() { const f = $("frame"); if (f) $("pv").style.transform = `scale(${f.clientWidth / 1280})`; }
  function paintPg() {
    if (!last) return;
    const n = last.plan.all.length; slide = Math.max(0, Math.min(n - 1, slide));
    $("pg").textContent = `${slide + 1} / ${n}`;
    $("pgt").textContent = title(last.plan.all[slide]) + (slide >= last.plan.appendixFrom ? " · " + t("topics.in_appendix") : "");
  }
  function refresh(focus?: string) {
    clearTimeout(rt);
    rt = window.setTimeout(() => {
      last = YW.assemble(cfg());
      if (focus) { const i = last.plan.all.indexOf(focus); if (i >= 0) slide = i; }
      paintPg();
      $<HTMLIFrameElement>("pv").srcdoc = last.html.replace("<script>window.DECK=", `<script>location.hash="#${lang()}-${slide + 1}";window.DECK=`);
      paintStrip();
    }, 140);
  }
  /* thumbnail strip: the real slides, final state, in a shadow root with the deck's own CSS */
  let stripRoot: ShadowRoot | null = null;
  function paintStrip() {
    if (!last) return;
    const host = $("strip");
    if (!stripRoot) stripRoot = host.attachShadow({ mode: "open" });
    const doc = new DOMParser().parseFromString(last.html, "text/html");
    const slides = Array.from(doc.querySelectorAll<HTMLElement>(`.deck[lang="${lang()}"] .slide`));
    const css = YW.ASSETS.css.replace(/:root\{/g, ":host{").replace(/@font-face\{[^}]*\}/g, "");
    const items = slides.map((sl, i) => {
      sl.classList.add("active", "in"); sl.querySelector(".foot")?.remove();
      return `${i === last.plan.appendixFrom ? '<span class="div"></span>' : ""}<button class="t${i === slide ? " cur" : ""}" data-i="${i}" title="${i + 1}. ${esc(title(last.plan.all[i]))}"><span class="sc"><div class="deck on" lang="${lang()}">${sl.outerHTML}</div></span><b>${i + 1}</b></button>`;
    }).join("");
    stripRoot.innerHTML = `<style>${css}
      :host{display:block}
      .row{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:thin}
      .t{position:relative;flex:none;width:120px;height:75px;padding:0;border:1px solid rgba(0,0,0,.08);border-radius:8px;background:#fff;overflow:hidden;cursor:pointer;box-shadow:var(--shadow-1)}
      .t:hover{box-shadow:var(--shadow-2)} .t.cur{outline:2px solid var(--brand);outline-offset:1px}
      .t b{position:absolute;right:4px;bottom:3px;font:600 10px var(--font);color:var(--ink3);background:#fff;border-radius:4px;padding:0 4px}
      .sc{position:absolute;left:0;top:0;width:1280px;height:800px;transform:scale(.09375);transform-origin:top left;pointer-events:none}
      .sc .deck{position:absolute;inset:0;display:block;font-family:var(--font);color:var(--ink);--gut:84px}
      .sc .slide{transition:none!important;animation:none!important;visibility:visible;opacity:1}
      .sc *{transition:none!important;animation:none!important}
      .div{flex:none;width:2px;margin:6px 2px;background:var(--line);border-radius:2px}
    </style><div class="row">${items}</div>`;
    stripRoot.querySelector(".row")!.addEventListener("click", e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("button.t"); if (b) goSlide(+b.dataset.i!);
    });
    stripRoot.querySelector(".t.cur")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function markStrip() {
    stripRoot?.querySelectorAll<HTMLElement>(".row > .t").forEach(b => b.classList.toggle("cur", +b.dataset.i! === slide));
    stripRoot?.querySelector(".row > .t.cur")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  /* larger preview: a modal at ~90% of the window, ← → to move, Esc to close */
  function openModal() {
    if (!last) return;
    const m = $("modal"); m.hidden = false;
    $<HTMLIFrameElement>("mpv").srcdoc = last.html.replace("<script>window.DECK=", `<script>location.hash="#${lang()}-${slide + 1}";window.DECK=`);
    fitModal(); paintMpg();
  }
  function fitModal() {
    const f = $("mframe"), s = Math.min((innerWidth * 0.9) / 1280, (innerHeight * 0.9 - 60) / 800);
    f.style.width = 1280 * s + "px"; f.style.height = 800 * s + "px"; $("mpv").style.transform = `scale(${s})`;
  }
  const paintMpg = () => { if (last) $("mpg").textContent = `${slide + 1} / ${last.plan.all.length} · ${title(last.plan.all[slide])}`; };
  const closeModal = () => { $("modal").hidden = true; $<HTMLIFrameElement>("mpv").srcdoc = ""; };
  function goSlide(n: number) {
    if (!last) return;
    slide = Math.max(0, Math.min(last.plan.all.length - 1, n)); paintPg(); markStrip();
    $<HTMLIFrameElement>("pv").contentWindow?.postMessage({ yw: "go", n: slide }, "*");
    if (!$("modal").hidden) { $<HTMLIFrameElement>("mpv").contentWindow?.postMessage({ yw: "go", n: slide }, "*"); paintMpg(); }
  }

  function paintAll() { paintText(); paintPkgs(); $<HTMLInputElement>("client").value = st.client; paintTopics(); paintTime(); paintRecent(); refresh(); }

  /* ───────── interactions ───────── */
  function wire() {
    $("pkgs").addEventListener("click", e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>(".pkg"); if (!b) return;
      const k = b.dataset.p!, next = st.packages.includes(k) ? st.packages.filter(x => x !== k) : [...st.packages, k];
      if (!next.length) { toast(t("pkg.need_one")); return; }
      if (st.dirty && !confirm(t("pkg.confirm"))) return;
      st.packages = next; M.applyDefaults(st); slide = 0; paintAll();
    });
    $("depth").addEventListener("click", e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("button"); if (!b || b.dataset.d === st.depth) return;
      if (st.dirty && !confirm(t("pkg.confirm"))) return;
      st.depth = b.dataset.d as M.DepthMode; M.applyDefaults(st); paintAll();
    });
    $<HTMLInputElement>("client").addEventListener("input", e => { st.client = (e.target as HTMLInputElement).value; refresh(); });
    const topics = $("topics");
    topics.addEventListener("toggle", e => { const d = (e.target as HTMLElement).closest<HTMLDetailsElement>(".sec"); if (d) openSecs[d.dataset.sec!] = d.open; }, true);
    topics.addEventListener("change", e => {
      const el = e.target as HTMLInputElement, row = el.closest<HTMLElement>(".row"); if (!row || el.type !== "checkbox") return;
      const id = row.dataset.id!;
      if (el.checked) st.on.add(id); else { st.on.delete(id); st.apx.delete(id); }
      st.dirty = true; paintTopics(); paintTime(); refresh(id);
    });
    topics.addEventListener("click", e => {
      const tg = e.target as HTMLElement, row = tg.closest<HTMLElement>(".row"); if (!row) return;
      const id = row.dataset.id!, sec = row.dataset.sec!;
      const apx = tg.closest(".apx");
      if (apx) { if (st.apx.has(id)) st.apx.delete(id); else st.apx.add(id); st.dirty = true; paintTopics(); paintTime(); refresh(id); return; }
      if (tg.closest("[data-menu]")) { const open = row.classList.toggle("menu"); topics.querySelectorAll(".row.menu").forEach(r => { if (r !== row) r.classList.remove("menu"); }); if (open) row.querySelector<HTMLElement>(".ctl button")?.focus(); return; }
      const mv = tg.closest<HTMLElement>("[data-mv]");
      if (mv) { move(sec, id, +mv.dataset.mv!); return; }
      if (tg.closest(".tt")) jumpTo(id);
    });
    // drag to reorder within a section
    let drag: { id: string; sec: string } | null = null;
    const clearOver = () => topics.querySelectorAll(".over-top,.over-bot").forEach(r => r.classList.remove("over-top", "over-bot"));
    topics.addEventListener("dragstart", e => {
      const row = (e.target as HTMLElement).closest<HTMLElement>(".row[draggable]"); if (!row) return;
      drag = { id: row.dataset.id!, sec: row.dataset.sec! }; row.classList.add("dragging");
      e.dataTransfer!.effectAllowed = "move"; try { e.dataTransfer!.setData("text/plain", drag.id); } catch { /* ignore */ }
      hideThumb();
    });
    topics.addEventListener("dragover", e => {
      if (!drag) return; const row = (e.target as HTMLElement).closest<HTMLElement>(".row");
      if (!row || row.dataset.sec !== drag.sec || row.dataset.id === drag.id) return;
      e.preventDefault(); clearOver();
      const r = row.getBoundingClientRect(); row.classList.add(e.clientY < r.top + r.height / 2 ? "over-top" : "over-bot");
    });
    topics.addEventListener("drop", e => {
      if (!drag) return; const row = (e.target as HTMLElement).closest<HTMLElement>(".row");
      if (!row || row.dataset.sec !== drag.sec) return;
      e.preventDefault();
      const list = st.order[drag.sec]; list.splice(list.indexOf(drag.id), 1);
      list.splice(list.indexOf(row.dataset.id!) + (row.classList.contains("over-bot") ? 1 : 0), 0, drag.id);
      st.dirty = true; const moved = drag.id; drag = null; clearOver(); paintTopics(); refresh(moved);
    });
    topics.addEventListener("dragend", () => { drag = null; clearOver(); topics.querySelectorAll(".dragging").forEach(r => r.classList.remove("dragging")); });
    // hover thumbnail: a one-module deck at its final state
    let thumbT = 0, hoverRow: HTMLElement | null = null;
    topics.addEventListener("mouseover", e => {
      const row = (e.target as HTMLElement).closest<HTMLElement>(".row");
      if (!row || drag || matchMedia("(hover: none)").matches || row === hoverRow) return;
      hoverRow = row; hideThumb();
      thumbT = window.setTimeout(() => {
        const th = $("thumb"), r = row.getBoundingClientRect(), f = th.querySelector("iframe")!;
        f.srcdoc = thumbFor(row.dataset.id!);
        const x = r.left > 340 ? r.left - 312 : Math.min(r.right + 12, innerWidth - 312), y = Math.max(8, Math.min(r.top - 60, innerHeight - 200));
        th.style.left = x + "px"; th.style.top = y + "px"; th.classList.add("on");
      }, 380);
    });
    topics.addEventListener("mouseleave", () => { hoverRow = null; hideThumb(); });
    function hideThumb() { clearTimeout(thumbT); $("thumb").classList.remove("on"); }

    if ("ResizeObserver" in window) new ResizeObserver(fitPreview).observe($("frame")); else addEventListener("resize", fitPreview);
    $("wtoggle").onclick = () => { showWaiting = !showWaiting; paintTopics(); };
    $("big").onclick = openModal;
    $("mprev").onclick = () => goSlide(slide - 1);
    $("mnext").onclick = () => goSlide(slide + 1);
    $("mclose").onclick = closeModal;
    $("modal").addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });
    addEventListener("resize", () => { if (!$("modal").hidden) fitModal(); });
    $("prev").onclick = () => goSlide(slide - 1);
    $("next").onclick = () => goSlide(slide + 1);
    $("html").onclick = () => { const c = cfg(), r = YW.assemble(c); download(new Blob([r.html], { type: "text/html" }), r.filename); remember("html", c); };
    // Present now: open the tab synchronously in the click (pop-up blockers allow it), then write the deck into it.
    // No blob URL and no download attribute, so no browser can turn it into a file download.
    $("present").onclick = () => {
      const w = window.open("", "_blank");
      if (!w) { toast(t("export.popup")); return; }
      const c = cfg(), r = YW.assemble(c);
      w.document.open(); w.document.write(r.html); w.document.close();
      try { w.opener = null; } catch { /* ignore */ }
      remember("present", c);
    };
    $("pptx").onclick = async () => {
      const b = $<HTMLButtonElement>("pptx"), c = cfg(); b.disabled = true; b.textContent = t("export.working");
      try {
        await loadPptx();
        const r = YW.buildPptx(c), blob = await r.pptx.write({ outputType: "blob" });
        download(new Blob([blob], { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" }), r.filename); remember("pptx", c);
      } catch (err: any) { alert("PowerPoint export failed: " + err.message); }
      b.disabled = false; b.textContent = t("export.pptx");
    };
    $("link").onclick = () => {
      const url = location.href.split("#")[0] + M.encode(st, lang());
      history.replaceState(null, "", url);
      copy(url).then(() => toast(t("export.copied")), () => prompt(t("export.link"), url));
    };
    $("recent").addEventListener("click", e => {
      const tg = e.target as HTMLElement, o = tg.closest<HTMLElement>("[data-open]"), d = tg.closest<HTMLElement>("[data-del]"), list = loadRecent();
      if (o) { const r = list[+o.dataset.open!]; if (r) { const q = new URLSearchParams(r.link.split("?")[1]); const c = M.decode(q); if (c) { M.applyLink(st, c); if (c.lang !== lang()) setLang(c.lang); paintAll(); scrollTo({ top: 0, behavior: "smooth" }); } } }
      if (d) { list.splice(+d.dataset.del!, 1); saveRecent(list); paintRecent(); }
    });
    $("rclear").onclick = () => { saveRecent([]); paintRecent(); };
  }

  function move(sec: string, id: string, dir: number) {
    const list = st.order[sec], i = list.indexOf(id), j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]]; st.dirty = true; paintTopics(); refresh(id);
    builder.querySelector<HTMLElement>(`.row[data-id="${id}"] [data-mv="${dir}"]`)?.focus();
  }
  function jumpTo(id: string) { if (!last) return; const i = last.plan.all.indexOf(id); if (i >= 0) goSlide(i); }

  const thumbCache = new Map<string, string>();
  function thumbFor(id: string) {
    const key = `${id}|${lang()}|${st.packages}|${M.cleanClient(st.client)}`;
    if (!thumbCache.has(key)) {
      const c = cfg(true); c.main = M.FRAME.includes(id) ? [] : [id]; c.appendix = [];
      const r = YW.assemble(c), i = id === "cover" ? 0 : id === "agenda" ? 1 : id === M.FRAME_LAST ? r.plan.all.length - 1 : r.plan.all.indexOf(id);
      thumbCache.set(key, r.html.replace("<script>window.DECK=", `<style>.foot{display:none}</style><script>location.hash="#${lang()}-${i + 1}";window.DECK=`));
    }
    return thumbCache.get(key)!;
  }

  function download(blob: Blob, name: string) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function copy(text: string) {
    if (navigator.clipboard && isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise<void>((res, rej) => {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? res() : rej(new Error("copy failed")); } catch (e) { rej(e); }
      ta.remove();
    });
  }

  /* ───────── recent decks (this browser only) ───────── */
  interface Recent { at: number; kind: string; link: string; client: string; packages: string[]; depth: string; lang: string }
  function loadRecent(): Recent[] { try { const v = JSON.parse(localStorage.getItem(RECENT) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } }
  function saveRecent(list: Recent[]) { try { localStorage.setItem(RECENT, JSON.stringify(list.slice(0, MAX_RECENT))); } catch { /* ignore */ } }
  function remember(kind: string, c: ReturnType<typeof cfg>) {
    const link = M.encode(st, c.lang);
    const list = loadRecent().filter(r => r.link !== link);
    list.unshift({ at: Date.now(), kind, link, client: c.client, packages: c.packages, depth: c.depth, lang: c.lang }); saveRecent(list); paintRecent();
  }
  function paintRecent() {
    const ul = $("recent"), list = loadRecent();
    $("rclear").hidden = !list.length;
    if (!list.length) { ul.innerHTML = `<li class="empty">${esc(t("recent.empty"))}</li>`; return; }
    ul.innerHTML = list.map((r, i) => {
      const when = new Date(r.at).toLocaleString(lang() === "zh" ? "zh-CN" : "en-SG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      const pk = r.packages.map(k => C.site.packages[k]?.name[lang()] || k).join(" + ");
      return `<li><div class="w"><b>${esc(r.client || t("recent.generic"))}</b><small>${esc(`${pk} · ${t("depth." + r.depth)} · ${r.lang.toUpperCase()} · ${r.kind.toUpperCase()} · ${when}`)}</small></div>
        <button class="btn sm" data-open="${i}">${esc(t("recent.open"))}</button><button class="x" data-del="${i}" aria-label="${esc(t("recent.forget"))}" title="${esc(t("recent.forget"))}">×</button></li>`;
    }).join("");
  }

  /* ───────── routing ───────── */
  function fromLink(q: URLSearchParams) {
    const c = M.decode(q);
    if (c === null) return;
    if (c === false) { setTimeout(() => toast(t("recent.bad_link")), 300); return; }
    M.applyLink(st, c);
    if (c.lang !== lang()) setLang(c.lang);
    setTimeout(() => toast(t(c.legacy ? "recent.legacy" : "recent.restored")), 300);
  }

  const api = {
    mount(el: HTMLElement) {
      root = el;
      builder = document.createElement("div"); reviewEl = document.createElement("div");
      root.append(builder, reviewEl);
      skeleton();
      review.mount(reviewEl);
      (window as any).__ywsp = { sharing: { st, M, YW, cfg, selection: () => M.selection(st), loadPptx, repaint: paintAll } };
    },
    show(r: Route) {
      view = r.path[0] === "review" ? "review" : "builder";
      builder.hidden = view !== "builder"; reviewEl.hidden = view !== "review";
      if (view === "review") { review.show(r.query); return; }
      if (r.query.has("v")) { fromLink(r.query); history.replaceState(null, "", "#/sharing"); booted = true; paintAll(); return; }
      if (!booted) { booted = true; paintAll(); }
      else fitPreview();
    },
    lang() { if (view === "review") review.paint(); thumbCache.clear(); if (booted) paintAll(); },
    key(e: KeyboardEvent) {
      if (view !== "builder") return review.key?.(e) || false;
      if (!$("modal").hidden) {
        if (e.key === "Escape") { closeModal(); return true; }
        if (e.key === "ArrowRight") { goSlide(slide + 1); return true; }
        if (e.key === "ArrowLeft") { goSlide(slide - 1); return true; }
      }
      if (e.key === "ArrowRight" && !(e.target as HTMLElement).closest?.("input,button,select,textarea")) { goSlide(slide + 1); return true; }
      if (e.key === "ArrowLeft" && !(e.target as HTMLElement).closest?.("input,button,select,textarea")) { goSlide(slide - 1); return true; }
      return false;
    },
  } satisfies PackApp;
  return api;
}
