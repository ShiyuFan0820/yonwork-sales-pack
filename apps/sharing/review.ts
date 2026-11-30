// Review (round 2 §G.7, internal): every module that is a draft (origin: proposed), makes an unconfirmed claim
// (confirm: true) or has Chinese not yet reviewed. EN and ZH previews side by side at their final state, filters,
// tick per item / section / package, what would become exportable and how each package's share changes.
// Output: a list of ids (copy) or approvals.yaml (download). Nothing is written to the repo from the browser.
import C from "virtual:sharing";
import { getLang } from "../../packages/ui/lang";
import { esc, toast } from "../../packages/ui/util";
import { YW } from "./kit";
import { FRAME, merge } from "./model";

type State = "draft" | "confirm" | "zh";
const states = (id: string): State[] => {
  const m = C.modules[id], out: State[] = [];
  if (m.origin === "proposed") out.push("draft");
  if (m.confirm) out.push("confirm");
  if (m.zh_status !== "reviewed") out.push("zh");
  return out;
};

export function createReview() {
  let el: HTMLElement, io: IntersectionObserver | null = null, sheet: CSSStyleSheet | null = null, deckDoc: Document | null = null;
  const approve = new Set<string>(), zhOk = new Set<string>();
  const f = { p: "", sec: "", st: "" };
  const lang = () => getLang() as "en" | "zh";
  const t = (key: string) => { const [g, k] = key.split("."); const v = C.i18n[g]?.[k]; return v ? v[lang()] : key; };
  const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(o[k] ?? ""));
  const pkgName = (k: string) => C.site.packages[k].name[lang()];
  const pkgsOf = (id: string) => Object.keys(C.site.packages).filter(k => C.site.packages[k].points.some(e => e[0] === id));
  const all = () => C.order.filter(id => states(id).length);
  const shown = () => all().filter(id =>
    (!f.p || pkgsOf(id).includes(f.p)) && (!f.sec || C.modules[id].section === f.sec) && (!f.st || states(id).includes(f.st as State)));

  /* one deck with every review slide (both languages), rendered into shadow roots that share one stylesheet */
  function deck() {
    if (deckDoc) return deckDoc;
    const P = Object.values(C.site.packages)[0];
    const ids = all().filter(id => !FRAME.includes(id));
    const r = YW.assemble({ lang: "en", packages: [], depth: "detailed", main: ids, appendix: [], client: "Acme Trading", date: YW.today(), still: true, title: P.title, subtitle: P.subtitle });
    deckDoc = new DOMParser().parseFromString(r.html, "text/html");
    sheet = new CSSStyleSheet();
    sheet.replaceSync(YW.ASSETS.css.replace(/:root\{/g, ":host{").replace(/@font-face\{[^}]*\}/g, "") +
      `:host{display:block;position:relative;width:100%;aspect-ratio:16/10;overflow:hidden;background:#fff}
       .sc{position:absolute;left:0;top:0;width:1280px;height:800px;transform-origin:top left}
       .sc .deck{position:absolute;inset:0;display:block;font-family:var(--font);color:var(--ink);--gut:84px}
       .sc .slide{visibility:visible;opacity:1} .sc *{transition:none!important;animation:none!important} .foot{display:none}`);
    return deckDoc;
  }
  function renderPreview(host: HTMLElement) {
    const [id, lg] = host.dataset.pv!.split("|"), d = deck();
    const sl = d.querySelector<HTMLElement>(`.deck[lang="${lg}"] .slide[data-id="${id}"]`);
    const root = host.shadowRoot || host.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheet!];
    if (!sl) { root.innerHTML = ""; return; }
    const c = sl.cloneNode(true) as HTMLElement; c.classList.add("active", "in");
    root.innerHTML = `<div class="sc"><div class="deck on" lang="${lg}">${c.outerHTML}</div></div>`;
    const sc = root.querySelector<HTMLElement>(".sc")!; sc.style.transform = `scale(${host.clientWidth / 1280})`;
  }

  /* what the ticks would change (§G.6): exportable count, and each package's Overview share before → after */
  function impact() {
    const would = all().filter(id => !C.modules[id].exportable && approve.has(id)).length;
    const lines = Object.keys(C.site.packages).map(k => {
      const pts = merge([k]).filter(p => !FRAME.includes(p.id) && p.depth === "core");
      const ok = (id: string, after: boolean) => C.modules[id].exportable || (after && approve.has(id));
      const own = (after: boolean) => pts.filter(p => p.from.includes(k) && ok(p.id, after)).length;
      const tot = (after: boolean) => pts.filter(p => ok(p.id, after)).length;
      const pct = (a: number, b: number) => (b ? Math.round(a / b * 100) : 0) + "%";
      return fill(t("review.share"), { pkg: pkgName(k), a: pct(own(false), tot(false)), b: pct(own(true), tot(true)) });
    });
    return { would, lines };
  }

  function card(id: string) {
    const m = C.modules[id], st = states(id), ttl = lang() === "zh" ? m.title_zh : m.title;
    const flags = (st.includes("draft") ? `<span class="tg draft">${t("review.s_draft")}</span>` : "") +
      (st.includes("confirm") ? `<span class="tg confirm">${t("review.s_confirm")}</span>` : "") +
      (st.includes("zh") ? `<span class="tg zh">${t("review.s_zh")}</span>` : "");
    const src = [`${t("review.kmap")} ${m.kp || "—"}`, ...m.facts.map(x => "facts." + x)].join(" · ");
    const needsApprove = st.includes("draft") || st.includes("confirm");
    return `<article class="rv" data-id="${esc(id)}">
      <div class="rv-pvs"><div class="rv-pv"><span class="lg">EN</span><div class="pvh" data-pv="${esc(id)}|en"></div></div><div class="rv-pv"><span class="lg">中文</span><div class="pvh" data-pv="${esc(id)}|zh"></div></div></div>
      <div class="rv-body">
        <div class="rv-top"><code>${esc(id)}</code>${m.kp ? `<span class="kp">${esc(m.kp)}</span>` : ""}${flags}</div>
        <h3>${esc(ttl)}</h3>
        ${st.includes("confirm") ? `<p class="claim"><b>${t("review.claim")}:</b> ${esc(m.claim)}</p>` : ""}
        <p class="used">${t("review.packages")}: ${esc(pkgsOf(id).map(pkgName).concat(C.site.shared.some(e => e[0] === id) ? ["Shared"] : []).join(" · "))} · ${t("review.sources")}: ${esc(src)}</p>
        <div class="oks">${needsApprove ? `<label class="ok"><input type="checkbox" data-ap="${esc(id)}"${approve.has(id) ? " checked" : ""}> ${t("review.approve")}</label>` : ""}
          ${st.includes("zh") ? `<label class="ok"><input type="checkbox" data-zh="${esc(id)}"${zhOk.has(id) ? " checked" : ""}> ${t("review.zh_ok")}</label>` : ""}</div>
      </div></article>`;
  }

  function paint() {
    const ids = shown(), pk = Object.keys(C.site.packages);
    const opt = (v: string, label: string, cur: string) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(label)}</option>`;
    el.innerHTML = `<div class="wrap page sh rvw">
      <header class="sh-head"><div><div class="eyebrow">${esc(t("top.title"))}</div><h1 class="h-title">${esc(t("review.title"))}</h1>
        <p class="sub">${esc(t("review.intro"))}</p></div><a class="btn" href="#/sharing">${esc(t("top.builder"))}</a></header>
      <div class="rv-filters">
        <label>${t("review.f_package")}<select data-f="p">${opt("", t("review.all"), f.p)}${pk.map(k => opt(k, pkgName(k), f.p)).join("")}</select></label>
        <label>${t("review.f_section")}<select data-f="sec">${opt("", t("review.all"), f.sec)}${Object.keys(C.site.sections).map(s => opt(s, C.site.sections[s][lang()], f.sec)).join("")}</select></label>
        <label>${t("review.f_state")}<select data-f="st">${opt("", t("review.all"), f.st)}${opt("draft", t("review.s_draft"), f.st)}${opt("confirm", t("review.s_confirm"), f.st)}${opt("zh", t("review.s_zh"), f.st)}</select></label>
        <span class="cnt">${esc(fill(t("review.count"), { n: ids.length }))}</span>
        <span class="bulk"><button class="btn sm" data-bulk="shown">${t("review.tick_shown")}</button>
          ${f.sec ? `<button class="btn sm" data-bulk="section">${t("review.tick_section")}</button>` : ""}
          ${f.p ? `<button class="btn sm" data-bulk="package">${t("review.tick_package")}</button>` : ""}
          <button class="btn sm" data-bulk="clear">${t("review.clear")}</button></span>
      </div>
      ${ids.length ? `<div class="rv-list">${ids.map(card).join("")}</div>` : `<p class="sub">${esc(t("review.all_clear"))}</p>`}
      <div class="rv-out"><div class="imp" id="rv-imp"></div>
        <textarea id="rv-text" readonly rows="3" placeholder="${esc(t("review.none"))}"></textarea>
        <div class="acts"><button class="btn primary" id="rv-copy">${esc(t("review.copy"))}</button><button class="btn" id="rv-dl">${esc(t("review.download"))}</button></div></div>
    </div>`;
    out();
    io?.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io!.unobserve(e.target); renderPreview(e.target as HTMLElement); } }), { rootMargin: "500px" });
    el.querySelectorAll<HTMLElement>(".pvh").forEach(h => io!.observe(h));
  }

  function yaml() {
    const a = all().filter(id => approve.has(id)), z = all().filter(id => zhOk.has(id));
    if (!a.length && !z.length) return "";
    return `# Sharing Review · ${YW.today()} · ${a.length} approved, ${z.length} Chinese reviewed\n` +
      `# approve: origin → approved, confirm → false · zh_reviewed: zh_status → reviewed\n` +
      `approve: [${a.join(", ")}]\nzh_reviewed: [${z.join(", ")}]\n`;
  }
  function out() {
    const imp = impact(), n = approve.size + zhOk.size;
    (el.querySelector("#rv-imp") as HTMLElement).innerHTML = `<b class="num">${n}</b> ${esc(t("review.picked"))} · <b class="num">${imp.would}</b> ${esc(t("review.exportable"))}<br><small>${imp.lines.map(esc).join(" · ")}</small>`;
    (el.querySelector("#rv-text") as HTMLTextAreaElement).value = yaml();
  }
  function tick(ids: string[], on = true) {
    for (const id of ids) {
      const st = states(id);
      if (st.includes("draft") || st.includes("confirm")) on ? approve.add(id) : approve.delete(id);
      if (st.includes("zh")) on ? zhOk.add(id) : zhOk.delete(id);
    }
    paint();
  }

  return {
    mount(e: HTMLElement) {
      el = e;
      el.addEventListener("change", ev => {
        const c = ev.target as HTMLInputElement | HTMLSelectElement;
        if ("dataset" in c && (c as HTMLSelectElement).dataset.f) { (f as any)[(c as HTMLSelectElement).dataset.f!] = c.value; paint(); return; }
        const i = c as HTMLInputElement;
        if (i.dataset.ap) { i.checked ? approve.add(i.dataset.ap) : approve.delete(i.dataset.ap); out(); }
        if (i.dataset.zh) { i.checked ? zhOk.add(i.dataset.zh) : zhOk.delete(i.dataset.zh); out(); }
      });
      el.addEventListener("click", ev => {
        const tg = ev.target as HTMLElement, b = tg.closest<HTMLElement>("[data-bulk]");
        if (b) {
          const k = b.dataset.bulk;
          if (k === "clear") { approve.clear(); zhOk.clear(); paint(); return; }
          const ids = k === "section" ? all().filter(id => C.modules[id].section === f.sec) : k === "package" ? all().filter(id => pkgsOf(id).includes(f.p)) : shown();
          tick(ids); return;
        }
        if (tg.closest("#rv-copy")) {
          const v = yaml(); if (!v) { toast(t("review.none")); return; }
          navigator.clipboard?.writeText(v).then(() => toast(t("export.copied")), () => prompt(t("review.copy"), v));
        }
        if (tg.closest("#rv-dl")) {
          const v = yaml(); if (!v) { toast(t("review.none")); return; }
          const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([v], { type: "text/yaml" })); a.download = "approvals.yaml";
          document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        }
      });
      addEventListener("resize", () => el.querySelectorAll<HTMLElement>(".pvh").forEach(h => { const sc = h.shadowRoot?.querySelector<HTMLElement>(".sc"); if (sc) sc.style.transform = `scale(${h.clientWidth / 1280})`; }));
    },
    show(q?: URLSearchParams) { if (q?.get("p") && C.site.packages[q.get("p")!]) f.p = q.get("p")!; paint(); },
    paint,
    key: (_e: KeyboardEvent) => false,
  };
}
