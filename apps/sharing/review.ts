// Review (brief §5.5.5 step 4, internal): every draft (origin: proposed) or unconfirmed (confirm: true) module with its
// preview and an approve checklist. The result is a list of ids the owner pastes back; nothing is written from the browser.
import C from "virtual:sharing";
import { getLang } from "../../packages/ui/lang";
import { esc, toast } from "../../packages/ui/util";
import { YW } from "./kit";
import { FRAME } from "./model";

export function createReview() {
  let el: HTMLElement, io: IntersectionObserver | null = null;
  const picked = new Set<string>();
  const lang = () => getLang() as "en" | "zh";
  const t = (key: string) => { const [g, k] = key.split("."); const v = C.i18n[g]?.[k]; return v ? v[lang()] : key; };

  const drafts = () => C.order.filter(id => !C.modules[id].exportable);
  const usedIn = (id: string) => Object.entries(C.site.packages).filter(([, p]) => p.points.some(e => e[0] === id))
    .map(([, p]) => p.name[lang()]).concat(C.site.shared.some(e => e[0] === id) ? ["Shared"] : []);

  function previewHtml(id: string) {
    const c = { lang: lang(), packages: [], depth: "detailed", main: FRAME.includes(id) ? [] : [id], appendix: [], client: "Acme Trading",
      date: YW.today(), still: true, title: Object.values(C.site.packages)[0].title, subtitle: Object.values(C.site.packages)[0].subtitle };
    const r = YW.assemble(c), i = r.plan.all.indexOf(id);
    return r.html.replace("<script>window.DECK=", `<style>.foot{display:none}</style><script>location.hash="#${lang()}-${i + 1}";window.DECK=`);
  }

  function paint() {
    const ids = drafts();
    const card = (id: string) => {
      const m = C.modules[id], ttl = lang() === "zh" ? m.title_zh : m.title;
      const flags = (m.origin === "proposed" ? `<span class="tg draft">${t("review.new")}</span>` : "") + (m.confirm ? `<span class="tg confirm">${t("topics.confirm")}</span>` : "");
      return `<article class="rv" data-id="${esc(id)}">
        <div class="rv-pv"><iframe data-src="${esc(id)}" title="${esc(ttl)}" tabindex="-1" loading="lazy"></iframe></div>
        <div class="rv-body">
          <div class="rv-top"><code>${esc(id)}</code>${m.kp ? `<span class="kp">${esc(m.kp)}</span>` : ""}${flags}</div>
          <h3>${esc(ttl)}</h3>
          ${m.confirm ? `<p class="claim"><b>${t("review.claim")}:</b> ${esc(m.claim)}</p>` : ""}
          <p class="used">${t("review.packages")}: ${esc(usedIn(id).join(" · "))} · ${esc(m.layout)} · ${m.minutes} min</p>
          <label class="ok"><input type="checkbox" data-pick="${esc(id)}"${picked.has(id) ? " checked" : ""}> ${t("review.approve")}</label>
        </div></article>`;
    };
    el.innerHTML = `<div class="wrap page sh rvw">
      <header class="sh-head"><div><div class="eyebrow">${esc(t("top.title"))}</div><h1 class="h-title">${esc(t("review.title"))}</h1>
        <p class="sub">${esc(t("review.intro"))} ${esc(t("review.zh_note"))}</p></div><a class="btn" href="#/sharing">${esc(t("top.builder"))}</a></header>
      ${ids.length ? `<div class="rv-list">${ids.map(card).join("")}</div>` : `<p class="sub">${esc(t("review.all_clear"))}</p>`}
      <div class="rv-out"><div><b class="num" id="rv-n"></b> <span>${esc(t("review.picked"))}</span></div>
        <textarea id="rv-text" readonly rows="3" placeholder="${esc(t("review.none"))}"></textarea>
        <button class="btn primary" id="rv-copy">${esc(t("review.copy"))}</button></div>
    </div>`;
    out();
    io?.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const f = e.target as HTMLIFrameElement; io!.unobserve(f);
      f.srcdoc = previewHtml(f.dataset.src!);
    }), { rootMargin: "400px" });
    el.querySelectorAll("iframe[data-src]").forEach(f => io!.observe(f));
    el.querySelectorAll<HTMLElement>(".rv-pv").forEach(p => { const f = p.firstElementChild as HTMLElement; f.style.transform = `scale(${p.clientWidth / 1280 || 0.25})`; });
  }
  function out() {
    const list = drafts().filter(id => picked.has(id));
    (el.querySelector("#rv-n") as HTMLElement).textContent = String(list.length);
    (el.querySelector("#rv-text") as HTMLTextAreaElement).value = list.length ? `Approve in Sharing (${list.length}): ${list.join(", ")}` : "";
  }

  return {
    mount(e: HTMLElement) {
      el = e;
      el.addEventListener("change", ev => {
        const c = ev.target as HTMLInputElement; if (!c.dataset.pick) return;
        if (c.checked) picked.add(c.dataset.pick); else picked.delete(c.dataset.pick);
        out();
      });
      el.addEventListener("click", ev => {
        if (!(ev.target as HTMLElement).closest("#rv-copy")) return;
        const v = (el.querySelector("#rv-text") as HTMLTextAreaElement).value;
        if (!v) { toast(t("review.none")); return; }
        navigator.clipboard?.writeText(v).then(() => toast(t("export.copied")), () => prompt(t("review.copy"), v));
      });
      addEventListener("resize", () => el.querySelectorAll<HTMLElement>(".rv-pv").forEach(p => { (p.firstElementChild as HTMLElement).style.transform = `scale(${p.clientWidth / 1280})`; }));
    },
    show() { paint(); },
    paint,
    key: (_e: KeyboardEvent) => false,
  };
}
