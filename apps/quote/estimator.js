// Quotation: the YonWork AI estimator, ported 1:1 from chunnsshing/yonwork-estimator (index.html, commit 190def2).
// Behaviour, CONFIG, AGENTS, TC, Terms, FAQ and the Excel export are unchanged. What changed for the pack:
// - WORKFLOWS comes from the case library + apps/quote/pricing.yaml at build time (one source, brief §3.2);
//   unpriced workflows show "Not priced yet" and can't be ticked;
// - language is the pack's shared state; views are #/quote, #/quote/faq, #/quote/terms;
// - the Excel quote cites a public Terms page (pack.yaml quote.terms_url), never the internal pack;
// - the look follows the pack's tokens (quote.css). Do not change numbers, rates, terms or wording here.
import DATA from "virtual:pack";
import { isZh } from "../../packages/ui/lang";
import { visualSvg } from "../../packages/ui/visuals";

export const MARKUP = `<div class="qt-bar">
  <div class="qt-title"><h1 data-t="title"></h1><small data-t="subtitle"></small></div>
  <div class="seg qt-views" role="tablist" aria-label="Pages"><button data-view="estimator" data-t="vEst"></button><button data-view="faq" data-t="vFaq"></button><button data-view="terms" data-t="vTerms"></button></div>
  <div class="qt-actions"><button class="btn" id="reset" data-t="reset"></button><button class="btn primary" id="xlsxBtn" data-t="export"></button></div>
</div>
<div class="qt-in">
  <div class="layout" id="viewEst">
    <main class="col">
      <section class="glass plat">
        <div class="lbl"><b data-t="erp"></b><span data-t="erpSub"></span></div>
        <div class="erp" role="radiogroup" aria-label="ERP platform" id="erp"></div>
      </section>

      <div class="grid2">
        <section class="glass card">
          <div class="chead"><div class="badge">1</div><div class="grow"><h2 data-t="s1"></h2></div><span class="tag yearly" data-t="yearly"></span></div>
          <div class="amount num" id="aLic"></div>
          <div class="ctl">
            <div class="stepper"><button data-step="users" data-d="-1" aria-label="−">−</button><input id="users" inputmode="numeric" class="num" aria-label="Users"><button data-step="users" data-d="1" aria-label="+">+</button></div>
            <div class="caption" id="licNote"></div>
          </div>
        </section>
        <section class="glass card">
          <div class="chead"><div class="badge">2</div><div class="grow"><h2 data-t="s2"></h2></div><span class="tag onetime" id="tag2"></span></div>
          <div class="amtrow">
            <div class="amount num" id="aHw"></div>
            <div class="seg" role="group"><button data-mode="local"><span data-t="local"></span><small data-t="localSub"></small></button><button data-mode="cloud"><span data-t="cloud"></span><small data-t="cloudSub"></small></button></div>
          </div>
          <div id="localBox">
            <div class="ctl">
              <div class="stepper"><button data-step="boxes" data-d="-1" aria-label="−">−</button><input id="boxes" inputmode="numeric" class="num" aria-label="AI Boxes"><button data-step="boxes" data-d="1" aria-label="+">+</button></div>
              <div class="caption"><span id="hwNote"></span><span class="tip">💡 <span data-t="boxHint"></span></span></div>
            </div>
            <label class="switch care"><span><span class="label"><span data-t="inclCare"></span> <span class="tag yearly" data-t="yearly"></span></span><br><span class="caption" id="careNote"></span></span><input type="checkbox" id="care"></label>
          </div>
          <div id="cloudBox">
            <div class="ctl">
              <div class="stepper"><button data-step="packs" data-d="-1" aria-label="−">−</button><input id="packs" inputmode="numeric" class="num" aria-label="AU packs"><button data-step="packs" data-d="1" aria-label="+">+</button></div>
              <div class="caption" id="auNote"></div>
            </div>
            <div class="hint">💡 <span id="auTotal"></span></div>
          </div>
        </section>
      </div>

      <section class="glass card">
        <div class="chead"><div class="badge">3</div><div class="grow"><h2 data-t="s3"></h2><div class="sub" id="nSel"></div></div><span class="tag onetime" data-t="onetime"></span></div>
        <div class="amount num" id="aWf"></div>
        <div class="chosen" id="chosen"></div>
        <div id="chosenEmpty" class="empty" data-t="chooseBelow"></div>
        <div id="wfNotes"></div>
      </section>

      <div class="grid2" id="row45">
        <section class="glass card" id="secAgent">
          <div class="chead"><div class="badge">4</div><div class="grow"><h2 data-t="sAg"></h2><div class="sub" data-t="agentSub"></div></div><span class="req" data-t="required"></span><span class="tag yearly" data-t="yearly"></span></div>
          <div class="amount num" id="aAg"></div>
          <div class="agents" id="agents"></div>
          <div id="agWarn"></div>
        </section>
        <section class="glass card" id="secMaint">
          <div class="chead"><div class="badge">5</div><div class="grow"><h2 data-t="sMt"></h2></div><span class="tag yearly" data-t="yearly"></span></div>
          <div class="amount num" id="aMt"></div>
          <label class="switch"><span><span class="label" data-t="inclMaint"></span><br><span class="caption" id="mtNote"></span></span><input type="checkbox" id="maint"></label>
        </section>
      </div>

      <section>
        <div class="cat-head"><h2 data-t="catalogue"></h2><div class="caption" data-t="catalogueNote"></div></div>
        <div class="chips" id="chips"></div>
        <div class="list" id="list"></div>
      </section>
    </main>

    <aside class="aside" id="totals">
      <div class="hero">
        <div class="l" data-t="first"></div>
        <div class="big num" id="tFirst"></div>
        <button class="alert" id="heroAlert" data-goto="agent" hidden>⚠️ <span data-t="agentNeed"></span></button>
        <div class="kpis">
          <div class="kpi"><div class="a"><span data-t="recurring"></span><small id="recSub"></small></div><div class="v num" id="tRec"></div></div>
          <div class="kpi"><div class="a"><span data-t="oneTime"></span><small>2 + 3</small></div><div class="v num" id="tOne"></div></div>
          <div class="kpi"><div class="a"><span data-t="three"></span><small data-t="threeSub"></small></div><div class="v num" id="tThree"></div></div>
        </div>
        <div class="fine"><span id="fine"></span> <a class="flink" href="#/quote/terms" data-t="seeTerms"></a></div>
      </div>
      <div class="glass card">
        <h2 data-t="breakdown"></h2>
        <div class="stack" id="stack" role="img"></div>
        <div class="rows" id="rows"></div>
        <div id="totNotes"></div>
      </div>
      <div class="glass card">
        <h2 data-t="client"></h2>
        <div class="caption" data-t="clientNote"></div>
        <div class="fields">
          <input class="field" id="company" autocomplete="organization">
          <input class="field" id="contact" autocomplete="name">
          <input class="field" id="email" type="email" autocomplete="email">
          <input class="field" id="manager">
        </div>
      </div>
    </aside>
  </div>

  <div class="docs" id="viewFaq" hidden>
    <nav class="toc glass" id="faqToc" aria-label="FAQ topics"></nav>
    <div class="doccol">
      <div class="glass card dochead"><h2 data-t="faqTitle"></h2><div class="caption" data-t="faqSub"></div><input class="field search" id="faqQ" type="search" autocomplete="off"></div>
      <div id="faqList" class="doccol"></div>
    </div>
  </div>

  <div class="docs" id="viewTerms" hidden>
    <nav class="toc glass" id="termsToc" aria-label="Sections"></nav>
    <article class="glass card terms" id="termsDoc"></article>
  </div>
</div>
<button class="bar glass" data-goto-id="totals"><span data-t="first"></span><b class="num" id="barTotal"></b></button>
<div class="scrim" id="sheet" hidden><div class="sheet" id="sheetBox" role="dialog" aria-modal="true" aria-labelledby="shTitle"></div></div>
</div>`;

/** root: the mounted view element (with MARKUP inside). api: the pack hooks (view, go, active, toast, termsUrl). */
export function start(root, api) {
const CONFIG = { licence: 96, box: 20000, usersPerBox: 5, auPack: 300, auPerPack: 20000, maxPacks: 9999, rate: 950, maintRate: 0.10, years: 3, maxUsers: 9999, maxBoxes: 999 };
const ERPS = [["ys", "YS", "YonSuite"], ["yb", "YB", "YonBIP"], ["ncc", "NCC", "NC Cloud"]];
/* Required on every ERP (at least one). Yearly fee per agent. */
const AGENTS = [
  { id: "finance", en: "Finance Agent", zh: "财务智能体", price: 8100 },
  { id: "scm", en: "SCM Agent", zh: "供应链智能体", price: 8100 },
];
const WORKFLOWS = DATA.workflows;
const locked = id => { const w = WORKFLOWS.find(x => x.id === id); return !w || w.price == null; };

const TEXT = {
  title: ["Quotation", "报价"],
  vEst: ["Estimator", "估算器"], vFaq: ["FAQ", "常见问题"], vTerms: ["Terms", "条款"],
  faqTitle: ["Frequently asked questions", "常见问题"],
  faqSub: ["Short answers to what clients ask most. The Terms and Conditions are the binding version.", "客户最常问的问题简答。具有约束力的内容以条款为准。"],
  faqSearch: ["Search questions", "搜索问题"], faqNone: ["No questions match your search.", "没有匹配的问题。"],
  seeTerms: ["Terms and FAQ", "条款与常见问题"],
  subtitle: ["Yonyou Singapore · AI quotation · all prices in SGD, excluding GST", "用友新加坡 · AI 报价 · 所有价格以新元计，不含消费税"],
  reset: ["Clear", "清空"], export: ["Export Excel", "导出 Excel"],
  erp: ["ERP platform", "ERP 平台"], erpSub: ["Goes on the Excel quotation", "将显示在 Excel 报价单上"],
  s1: ["User licence", "用户许可"], s2: ["AI model", "AI 模型"], s3: ["Workflow", "工作流"], sAg: ["Agent", "智能体"], sMt: ["Maintenance", "运维"],
  yearly: ["Yearly", "每年"], onetime: ["One-time", "一次性"], required: ["Required", "必选"],
  local: ["Local AI", "本地 AI"], localSub: ["Enterprise AI Box", "企业级 AI 一体机"],
  cloud: ["Cloud AI", "云端 AI"], cloudSub: ["AI Units (AU)", "AI 点数（AU）"],
  payg: ["Pay as you go", "按需付费"],
  boxHint: ["We suggest one AI Box for every 5 users.", "建议每 5 位用户配置一台 AI 一体机。"],
  chooseBelow: ["No workflows yet. Tick them in the catalogue below.", "尚未选择工作流。请在下方目录中勾选。"],
  agentSub: ["Pick at least 1", "至少选择 1 个"],
  agentNeed: ["Select at least 1 agent.", "请至少选择 1 个智能体。"],
  exportBlocked: ["Select at least 1 agent in Section 4 before exporting.", "导出前请在第 4 部分至少选择 1 个智能体。"],
  perYear: ["/ year", "/ 年"],
  inclMaint: ["Include maintenance", "包含运维服务"],
  inclCare: ["Add Yonyou Care", "加购 Yonyou Care"], sCare: ["Yonyou Care", "Yonyou Care"],
  catalogue: ["Workflow catalogue", "工作流目录"],
  catalogueNote: ["Tick a workflow to add it to the quotation. Click a card for what it does, how it works and what it costs.", "勾选工作流即加入报价。点击卡片查看功能、运作流程和费用。"],
  all: ["All", "全部"], selected: ["Selected", "已选"], details: ["Details", "详情"],
  add: ["Add to quotation", "加入报价"], remove: ["Remove from quotation", "从报价中移除"], close: ["Close", "关闭"],
  first: ["Total first-year investment", "首年总投资"],
  recurring: ["Recurring", "经常性费用"],
  oneTime: ["One-time", "一次性费用"], three: ["3-year investment", "3 年总投资"], threeSub: ["at current prices", "按现行价格"],
  breakdown: ["Breakdown", "费用明细"], optedOut: ["Opted out", "不含"],
  client: ["Client details", "客户信息"], clientNote: ["Goes on the Excel quotation.", "会写入 Excel 报价单，仅保存在本浏览器中。"],
  company: ["Company name", "公司名称"], contact: ["Contact person", "联系人"], email: ["Email", "电子邮箱"], manager: ["Sales Manager", "销售经理"],
  whatItDoes: ["What it does", "功能说明"], howItWorks: ["How it works", "运作流程"],
  feeKey: ["Workflow fee · one-time", "工作流费用 · 一次性"],
  feeNote: ["Design, build, testing and handover of this workflow.", "包括该工作流的设计、开发、测试与交付。"],
  feeTbcNote: ["Indicative: the client decides the deliverables (content, layout, metrics), so the price is confirmed after scoping and may change.", "参考价：交付内容（内容、版式、指标）由客户决定，价格在确认范围后确定，可能会有调整。"],
  feeNoneNote: ["No price yet: quoted after scoping.", "尚未定价：确认范围后报价。"],
  maintKey: ["Maintenance · yearly, optional", "运维 · 每年，可选"],
  maintNote: ["10% of this workflow's fee per year once it is live. The client can opt out.", "工作流上线后每年按该工作流费用的 10% 计费，客户可选择不含。"],
  casePage: ["Open the case page →", "查看案例页面 →"],
  notPriced: ["Not priced yet", "尚未定价"],
  priceTbc: ["PRICE TBC", "价格待定"], tbc: ["TBC", "待定"],
};
const DOMAINS = DATA.site.domains.filter(d => WORKFLOWS.some(w => w.d === d.id)).map(d => [d.id, d.name_en, d.name]);
const LANES = { ai: ["AI", "AI", "var(--lane-ai)"], erp: ["ERP", "ERP", "var(--lane-erp)"], user: ["You", "您", "var(--lane-people)"] };

const store = {
  get(k, d) { try { const v = localStorage.getItem("yw-ai-" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("yw-ai-" + k, JSON.stringify(v)); } catch {} },
};
const S = {
  users: store.get("users", 0), boxes: store.get("boxes", 0),
  aiMode: store.get("aiMode", "local"), packs: store.get("packs", 0),
  erp: ERPS.some(e => e[0] === store.get("erp", "ys")) ? store.get("erp", "ys") : "ys",
  selected: new Set(store.get("selected", []).filter(id => !locked(id))),
  agents: new Set(store.get("agents", []).filter(id => AGENTS.some(a => a.id === id))),
  maint: store.get("maint", true), care: store.get("care", false), filter: "all", open: null, faqQ: "",
  client: store.get("client", { company: "", contact: "", email: "", manager: "" }),
};
const zh = () => isZh();
const t = k => TEXT[k][zh() ? 1 : 0];
const L = (en, cn) => zh() ? (cn || en) : en;
const r2 = n => Math.round(n * 100) / 100;
const sgd = n => "S$" + Number(n).toLocaleString("en-SG", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const $ = id => document.getElementById(id);
const save = () => { store.set("users", S.users); store.set("boxes", S.boxes); store.set("aiMode", S.aiMode); store.set("packs", S.packs); store.set("erp", S.erp); store.set("selected", [...S.selected]); store.set("agents", [...S.agents]); store.set("maint", S.maint); store.set("care", S.care); store.set("client", S.client); };
const erpName = () => { const e = ERPS.find(e => e[0] === S.erp); return `${e[2]} (${e[1]})`; };

const title = w => L(w.en, w.zh), alt = w => zh() ? w.en : w.zh;
const domainName = d => { const x = DOMAINS.find(x => x[0] === d); return x ? L(x[1], x[2]) : d; };
function priceHTML(w) {
  if (w.price == null) return `<span class="tag none">${t("notPriced")}</span>`;
  return w.tbc ? `<span class="num">~${sgd(w.price)}</span><span class="tag tbc">${t("tbc")}</span>` : `<span class="num">${sgd(w.price)}</span>`;
}

function totals() {
  const chosen = WORKFLOWS.filter(w => S.selected.has(w.id));
  const agents = AGENTS.filter(a => S.agents.has(a.id));
  const licence = S.users * CONFIG.licence, hardware = S.aiMode === "cloud" ? S.packs * CONFIG.auPack : S.boxes * CONFIG.box;
  const workflow = chosen.reduce((a, w) => a + (w.price || 0), 0);
  const agent = agents.reduce((a, x) => a + x.price, 0);
  const maintenance = S.maint ? r2(workflow * CONFIG.maintRate) : 0;
  const care = S.care && S.aiMode === "local" ? S.boxes * TC.care : 0;   // Yonyou Care: yearly, per AI Box, Local AI only
  const recurring = r2(licence + care + agent + maintenance), oneTime = hardware + workflow;
  const tbc = chosen.filter(w => w.tbc && w.price != null), none = chosen.filter(w => w.price == null);
  return { chosen, agents, licence, care, partA: licence + care, hardware, workflow, agent, maintenance, recurring, oneTime, first: r2(recurring + oneTime),
    three: r2(recurring * CONFIG.years + oneTime), tbc, tbcSum: tbc.reduce((a, w) => a + w.price, 0), none, needAgent: !agents.length };
}

function notesHTML(T) {
  let h = "";
  if (T.none.length) h += `<div class="warn">⚠️ <span>${T.none.length === 1
      ? L("1 selected workflow has no price yet, so Section 3 does not include it.", "已选的 1 个工作流尚未定价，第 3 部分未计入其费用。")
      : L(`${T.none.length} selected workflows have no price yet, so Section 3 does not include them.`, `已选的 ${T.none.length} 个工作流尚未定价，第 3 部分未计入其费用。`)}</span></div>`;
  if (T.tbc.length) h += `<div class="info">ℹ️ <span>${L(
      `~ marks an indicative price. ${T.tbc.length === 1 ? "1 workflow" : T.tbc.length + " workflows"} (~${sgd(T.tbcSum)}) ${T.tbc.length === 1 ? "depends" : "depend"} on deliverables the client decides, such as report content, layout and metrics. The final price is confirmed after scoping and may change.`,
      `~ 表示参考价。其中 ${T.tbc.length} 个工作流（约 ${sgd(T.tbcSum)}）的交付内容由客户决定，如报表内容、版式和指标。最终价格在确认范围后确定，可能会有调整。`)}</span></div>`;
  return h;
}

function sheetHTML(w) {
  const on = S.selected.has(w.id);
  const steps = w.flow.map((s, i) => `<li><span class="n" style="background:${LANES[s.l][2]}">${i + 1}</span><span><b>${esc(L(s.s, s.s_zh))}</b>${s.n ? `<em>${esc(L(s.n, s.n_zh))}</em>` : ""}</span></li>`).join("");
  const feeNote = w.price == null ? t("feeNoneNote") : w.tbc ? t("feeTbcNote") : t("feeNote");
  const fee = w.price == null ? L("Price TBC", "价格待定") : (w.tbc ? "~" : "") + sgd(w.price);
  const mt = w.price == null ? L("10% of the fee", "费用的 10%") : (w.tbc ? "~" : "") + sgd(r2(w.price * CONFIG.maintRate));
  return `<div class="sh-head"><div style="flex:1;min-width:0"><span class="dom">${domainName(w.d)}</span><h3 id="shTitle">${esc(title(w))}</h3><div class="caption">${esc(alt(w))}</div></div>
      <button class="xbtn" data-close aria-label="${t("close")}">✕</button></div>
    <div class="sh-body">
      <div class="h3" style="margin-top:4px">${t("whatItDoes")}</div><p class="sum">${esc(L(w.sum, w.sum_zh))}</p><p>${esc(L(w.desc, w.desc_zh))}</p>
      <div class="h3">${t("howItWorks")}</div>
      <div class="legend">${Object.values(LANES).map(l => `<span style="--c:${l[2]}">${L(l[0], l[1])}</span>`).join("")}</div>
      <ol class="steps">${steps}</ol>
      <div class="costs"><div><div class="k">${t("feeKey")}<b class="num">${fee}</b></div><div class="note">${feeNote}</div></div>
        <div><div class="k">${t("maintKey")}<b class="num">${mt}</b></div><div class="note">${t("maintNote")}</div></div></div>
      ${w.case === false ? "" : `<a class="link" href="#/cases/${encodeURIComponent(w.id)}">${t("casePage")}</a>`}
    </div>
    <div class="sh-foot"><span class="price">${priceHTML(w)}</span>${w.price == null && !on ? `<button class="btn" disabled>${t("notPriced")}</button>` : `<button class="btn ${on ? "" : "primary"}" data-toggle="${w.id}">${on ? "✓ " + t("remove") : t("add")}</button>`}</div>`;
}

let sheetShown = null, sheetTimer;
function syncSheet() {
  const scrim = $("sheet"), box = $("sheetBox");
  const w = S.open && WORKFLOWS.find(x => x.id === S.open);
  clearTimeout(sheetTimer);
  if (w) {
    const keep = sheetShown === w.id ? box.scrollTop : 0;
    box.innerHTML = sheetHTML(w); box.scrollTop = keep;
    if (sheetShown !== w.id) {
      scrim.hidden = false; document.body.style.overflow = "hidden";
      requestAnimationFrame(() => requestAnimationFrame(() => scrim.classList.add("show")));
      const x = box.querySelector(".xbtn"); x && x.focus({ preventScroll: true });
    }
    sheetShown = w.id;
  } else if (sheetShown) {
    scrim.classList.remove("show"); document.body.style.overflow = "";
    sheetShown = null;
    sheetTimer = setTimeout(() => { scrim.hidden = true; }, 260);
  }
}

const VIEWS = ["estimator", "faq", "terms"];
const viewNow = () => { const v = api.view(); return VIEWS.includes(v) ? v : "estimator"; };

function render() {
  document.documentElement.lang = zh() ? "zh-Hans" : "en";
  const view = viewNow();
  root.className = "qt v-" + view;
  $("viewEst").hidden = view !== "estimator"; $("viewFaq").hidden = view !== "faq"; $("viewTerms").hidden = view !== "terms";
  root.querySelectorAll("[data-view]").forEach(b => { b.classList.toggle("on", b.dataset.view === view); b.setAttribute("aria-selected", b.dataset.view === view); });
  $("reset").hidden = $("xlsxBtn").hidden = view !== "estimator";
  root.querySelectorAll("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
  ["company", "contact", "email", "manager"].forEach(k => $(k).placeholder = t(k));
  const T = totals(), ap = T.tbc.length ? "~" : "";

  $("erp").innerHTML = ERPS.map(([k, code, name]) => `<button role="radio" aria-checked="${S.erp === k}" class="${S.erp === k ? "on" : ""}" data-erp="${k}"><b>${code}</b><span>${name}</span></button>`).join("");

  $("aLic").textContent = sgd(T.licence);
  $("licNote").textContent = L(`× ${sgd(CONFIG.licence)} per user per year`, `× 每用户每年 ${sgd(CONFIG.licence)}`);
  $("aHw").textContent = sgd(T.hardware);
  $("hwNote").textContent = L(`× ${sgd(CONFIG.box)} per Enterprise AI Box`, `× 每台企业级 AI 一体机 ${sgd(CONFIG.box)}`);
  $("auNote").textContent = L(`Starting top-up: packs × ${sgd(CONFIG.auPack)} per ${CONFIG.auPerPack.toLocaleString("en-SG")} AU`, `首次充值：包数 × 每 ${CONFIG.auPerPack.toLocaleString("en-SG")} AU ${sgd(CONFIG.auPack)}`);
  $("aWf").textContent = ap + sgd(T.workflow);
  $("aMt").textContent = (S.maint ? ap : "") + sgd(T.maintenance);
  if (document.activeElement !== $("users")) $("users").value = S.users;
  if (document.activeElement !== $("boxes")) $("boxes").value = S.boxes;
  if (document.activeElement !== $("packs")) $("packs").value = S.packs;
  root.querySelectorAll("[data-mode]").forEach(b => b.classList.toggle("on", b.dataset.mode === S.aiMode));
  $("localBox").hidden = S.aiMode !== "local"; $("cloudBox").hidden = S.aiMode !== "cloud";
  $("auTotal").textContent = L(`${(S.packs * CONFIG.auPerPack).toLocaleString("en-SG")} AU to start. Pay as you go: the client tops up anytime at ${sgd(CONFIG.auPack)} per ${CONFIG.auPerPack.toLocaleString("en-SG")} AU.`, `首次 ${(S.packs * CONFIG.auPerPack).toLocaleString("en-SG")} AU。按需付费：客户可随时充值，每 ${CONFIG.auPerPack.toLocaleString("en-SG")} AU ${sgd(CONFIG.auPack)}。`);
  $("care").checked = S.care;
  $("careNote").textContent = L(`${sgd(TC.care)} per AI Box per year${T.care ? ` × ${S.boxes} = ${sgd(T.care)}` : ""}. We handle warranty claims, run your workflows on Cloud AI at our cost while a box is repaired, and replace or lend a unit after ${TC.careRepairDays} business days.`,
    `每台 AI 一体机每年 ${sgd(TC.care)}${T.care ? ` × ${S.boxes} = ${sgd(T.care)}` : ""}。我们负责保修申请；一体机维修期间以云端 AI 运行您的工作流（费用由我们承担）；超过 ${TC.careRepairDays} 个工作日未修复则提供替换机或借用机。`);
  const tag2 = $("tag2"); tag2.className = "tag " + (S.aiMode === "cloud" ? "payg" : "onetime"); tag2.textContent = t(S.aiMode === "cloud" ? "payg" : "onetime");

  // 3 · Workflow
  $("nSel").textContent = T.chosen.length ? L(`${T.chosen.length} selected`, `已选 ${T.chosen.length} 个`) : "";
  $("chosen").innerHTML = T.chosen.map(w => `<div class="it"><button class="t" data-open="${w.id}"><b>${esc(title(w))}</b><span>${esc(alt(w))}</span></button>
      <div class="price">${priceHTML(w)}</div><button class="x" data-toggle="${w.id}" aria-label="Remove">⊗</button></div>`).join("");
  $("chosenEmpty").hidden = !!T.chosen.length;
  $("wfNotes").innerHTML = notesHTML(T);

  // 4 · Agent (required on every ERP)
  $("secAgent").classList.toggle("need", T.needAgent);
  $("aAg").textContent = sgd(T.agent);
  $("agents").innerHTML = AGENTS.map(a => { const on = S.agents.has(a.id); return `<button class="agent ${on ? "on" : ""}" data-agent="${a.id}" aria-pressed="${on}">
      <span class="row"><span class="ck">${on ? "✓" : ""}</span><b>${esc(L(a.en, a.zh))}</b></span><span class="alt">${esc(zh() ? a.en : a.zh)}</span>
      <span class="p num">${sgd(a.price)} <small>${t("perYear")}</small></span></button>`; }).join("");
  $("agWarn").innerHTML = T.needAgent ? `<div class="err">⚠️ <span>${t("agentNeed")}</span></div>` : "";

  // 5 · Maintenance
  $("maint").checked = S.maint;
  $("mtNote").textContent = S.maint
    ? L(`10% of the workflow charge (${ap}${sgd(T.workflow)}) per year. Optional support once workflows are live.`, `每年按工作流费用（${ap}${sgd(T.workflow)}）的 10% 计费。工作流上线后的可选支持服务。`)
    : L("The client has opted out of maintenance.", "客户已选择不含运维服务。");

  // Totals
  $("tFirst").textContent = ap + sgd(T.first);
  $("heroAlert").hidden = !T.needAgent;
  $("recSub").textContent = (T.care ? "1 + 2 + 4 + 5" : "1 + 4 + 5") + L(" · yearly", " · 每年");
  $("tRec").textContent = (S.maint ? ap : "") + sgd(T.recurring);
  $("tOne").textContent = ap + sgd(T.oneTime);
  $("tThree").textContent = ap + sgd(T.three);
  $("barTotal").textContent = ap + sgd(T.first);
  const paygNote = S.aiMode === "cloud" ? L(" Cloud AI is pay as you go: one-time includes the starting AU top-up only.", " 云端 AI 按需付费：一次性费用仅含首次 AU 充值。") : "";
  $("fine").textContent = (T.tbc.length
    ? L("All prices in SGD, excluding GST. ~ includes indicative workflow prices, confirmed after scoping.", "所有价格以新元计，不含消费税（GST）。~ 表示含工作流参考价，确认范围后定价。")
    : L("All prices in SGD, excluding GST.", "所有价格以新元计，不含消费税（GST）。")) + paygNote;

  const parts = [[1, "s1", "yearly", T.licence, "--c1"], [2, "s2", S.aiMode === "cloud" ? "payg" : "onetime", T.hardware, "--c2"], [3, "s3", "onetime", T.workflow, "--c3", ap]];
  if (T.care) parts.splice(2, 0, [2, "sCare", "yearly", T.care, "--c2"]);
  parts.push([4, "sAg", "yearly", T.agent, "--c4"]);
  parts.push([5, "sMt", "yearly", T.maintenance, "--c5", ap, !S.maint]);
  $("stack").innerHTML = T.first > 0 ? parts.filter(p => p[3] > 0).map(p => `<i style="flex-grow:${p[3]};background:var(${p[4]})" title="${p[0]} · ${esc(t(p[1]))}: ${sgd(p[3])} (${Math.round(p[3] / T.first * 100)}%)"></i>`).join("") : "";
  $("stack").setAttribute("aria-label", L("Share of first-year total by section", "各部分占首年总额的比例"));
  $("rows").innerHTML = parts.map(([n, k, cls, v, c, pre = "", off]) => `<div class="rowx"><span class="dot" style="background:var(${c})"></span>
      <span class="nm">${n} · ${esc(t(k))}<small><span class="tag ${cls}">${t(cls)}</span>${T.first > 0 && v > 0 ? ` ${Math.round(v / T.first * 100)}% ${L("of first year", "占首年")}` : ""}</small></span>
      <span class="v num">${off ? `<span class="off">${t("optedOut")}</span>` : pre + sgd(v)}</span></div>`).join("");
  // The ~ caveat is already in the hero fine print and Section 3; only the unpriced warning repeats here.
  $("totNotes").innerHTML = notesHTML({ ...T, tbc: [] });

  // Catalogue
  const chip = (key, label, n) => `<button class="chip ${S.filter === key ? "on" : ""}" data-filter="${key}">${label}<i>${n}</i></button>`;
  $("chips").innerHTML = chip("all", t("all"), WORKFLOWS.length)
    + DOMAINS.map(d => chip(d[0], domainName(d[0]), WORKFLOWS.filter(w => w.d === d[0]).length)).join("")
    + chip("selected", t("selected"), S.selected.size);
  const items = WORKFLOWS.filter(w => S.filter === "all" || (S.filter === "selected" ? S.selected.has(w.id) : w.d === S.filter));
  $("list").innerHTML = items.map(w => { const on = S.selected.has(w.id), lk = w.price == null && !on; return `<div class="wf glass ${on ? "sel" : ""} ${lk ? "locked" : ""}">
      <button class="pic vis" data-open="${w.id}" tabindex="-1" aria-hidden="true">${visualSvg(w.visual)}</button>
      <button class="check" ${lk ? `disabled title="${esc(t("notPriced"))}"` : `data-toggle="${w.id}"`} aria-pressed="${on}" aria-label="${esc(w.en)}">${on ? "✓" : ""}</button>
      <button class="open" data-open="${w.id}"><span class="t"><b>${esc(title(w))}</b><span class="alt">${esc(alt(w))}</span></span>
        <span class="foot"><span class="dom">${domainName(w.d)}</span><span class="price">${priceHTML(w)}</span><span class="more">${t("details")} ›</span></span></button></div>`; }).join("");

  syncSheet();
  if (view !== "estimator") { renderDocs(view); spy(); }
  save();
}

/* ---- Terms and FAQ ----
   Default answers agreed 17 Nov 2026 (see "YonWork quotation: terms to decide").
   Change a number here and the Terms, the FAQ and the Excel quotation all follow. */
const TC = {
  version: "1.0", effective: "17 November 2026",
  care: 4000, careBuyDays: 30, careRepairDays: 10,
  priceFixMonths: 12, priceNotice: 90, renewNotice: 60,
  payDays: 30, suspendDays: 30, liabilityMonths: 12,
  acceptDays: 10, warrantyDays: 30, deemedGoLiveDays: 30, pauseDays: 30, tbcTolerance: 15,
  thirdPartyDays: 2, auValidMonths: 12, exportDays: 30, cureDays: 30, doaDays: 7, boxWarrantyYears: 1,
};

function termsData() {
  const pct = Math.round(CONFIG.maintRate * 100), rate = sgd(CONFIG.rate).replace("S$", "SGD ");
  return [
    { t: ["Definitions and order of documents", "定义及文件优先顺序"], c: [
      [`These terms apply to YonWork products and services quoted by Yonyou Network Technology (Singapore) Private Limited ("Yonyou" or "Party B") to a client ("the Client" or "Party A").`,
       `本条款适用于 Yonyou Network Technology (Singapore) Private Limited（“用友”或“乙方”）向客户（“客户”或“甲方”）报价的 YonWork 产品和服务。`],
      [`"Workflow" means an AI automation that Yonyou builds for the Client on the YonWork platform. Technical documents may call it a "skill".`,
       `“工作流”指用友在 YonWork 平台上为客户构建的 AI 自动化流程。技术文档中可能称之为“技能”（skill）。`],
      [`"Agent" means an AI agent for the Client's ERP (YonSuite, YonBIP or NC Cloud), subscribed per year.`,
       `“智能体”指适用于客户 ERP（YonSuite、YonBIP 或 NC Cloud）的 AI 智能体，按年订阅。`],
      [`"Go-live" means the date a Workflow or Agent is first used in production, or the deemed date under clause 9.4.`,
       `“上线”指工作流或智能体首次用于生产环境的日期，或根据第 9.4 条视为上线的日期。`],
      [`"AI Box" means the Enterprise AI Box hardware that runs the AI model on the Client's premises. "AU" means the AI Units used by Cloud AI.`,
       `“AI 一体机”指在客户场所运行 AI 模型的企业级 AI 一体机硬件。“AU”指云端 AI 使用的 AI 点数。`],
      [`If documents conflict, a signed contract prevails, then the quotation, then these terms.`,
       `如文件之间存在冲突，以已签署的合同为准，其次为报价单，再次为本条款。`],
    ] },
    { t: ["Fees, invoicing and payment", "费用、开票与付款"], c: [
      [`Prices are in Singapore dollars (SGD) and exclude GST, which is added where applicable.`,
       `价格以新加坡元（SGD）计，不含消费税（GST），GST 按适用情况另行加收。`],
      [`Yearly fees for licences, Agents and maintenance are invoiced in advance on contract signing. The licence term starts on signing. The first 12-month term of Agents and maintenance starts on Go-live.`,
       `用户许可、智能体和运维的年费于签约时预先开票。用户许可期限自签约起算；智能体和运维的首个 12 个月期限自上线起算。`],
      [`Where Workflows go live on different dates, maintenance starts at the first Go-live and later Workflows are pro-rated to the same anniversary.`,
       `如各工作流上线日期不同，运维自首个工作流上线起算，之后上线的工作流按比例计费，与同一周年日对齐。`],
      [`AI Box hardware and the starting AU top-up are invoiced in full on contract signing.`,
       `AI 一体机硬件及首次 AU 充值于签约时全额开票。`],
      [`Implementation fees are invoiced 50% on contract signing, 30% on UAT acceptance and 20% on Go-live.`,
       `实施费按签约时 50%、UAT 验收时 30%、上线时 20% 开票。`],
      [`Invoices are due within ${TC.payDays} days of the invoice date.`,
       `发票须在开票日起 ${TC.payDays} 天内付款。`],
      [`If an invoice is more than ${TC.suspendDays} days overdue, Yonyou may suspend licences, Workflows and Agents until it is paid.`,
       `如发票逾期超过 ${TC.suspendDays} 天，用友可暂停用户许可、工作流和智能体，直至付清。`],
      [`Withholding taxes and bank charges are borne by the Client, so that Yonyou receives the full invoiced amount.`,
       `预扣税及银行手续费由客户承担，以确保用友收到发票全额。`],
      [`The agreement and its payment terms do not depend on the approval of any government grant, such as EDG or PSG. Yonyou provides the invoices and documents a grant claim requires.`,
       `本协议及其付款条款不以任何政府补助（如 EDG 或 PSG）获批为条件。用友提供补助申请所需的发票和文件。`],
    ] },
    { t: ["Licences", "用户许可"], c: [
      [`Each licence is for one named user and cannot be shared. A licence can be reassigned when a user leaves the Client.`,
       `每个用户许可仅限一名指定用户使用，不得共享。用户离开客户单位时，该许可可转给其他用户。`],
      [`Users added during a term are charged pro rata to the renewal date.`,
       `期限内新增的用户按比例计费至续约日。`],
      [`Reductions in users take effect at the next renewal. No refunds are given for unused licences during a term.`,
       `用户数减少于下一次续约时生效。期限内未使用的许可不予退款。`],
    ] },
    { t: ["Term, renewal and prices", "期限、续约与价格"], c: [
      [`The initial term is 12 months. It renews automatically for further 12-month terms unless either party gives written notice at least ${TC.renewNotice} days before renewal.`,
       `初始期限为 12 个月。除非任一方在续约前至少 ${TC.renewNotice} 天发出书面通知，否则自动续约，每次续约 12 个月。`],
      [`Recurring prices are fixed for the first ${TC.priceFixMonths} months. After that, renewals are at Yonyou's list price then in force, notified at least ${TC.priceNotice} days before renewal.`,
       `经常性费用首 ${TC.priceFixMonths} 个月价格固定。此后续约按用友届时有效的价目表计价，并至少在续约前 ${TC.priceNotice} 天通知。`],
      [`Multi-year totals shown by the estimator or in a quotation are estimates at current prices.`,
       `估算器或报价单中显示的多年合计为按现行价格的估算。`],
    ] },
    { t: ["Maintenance and support", "运维与支持"], c: [
      [`Maintenance is optional and costs ${pct}% of the Workflow implementation fee per year. For indicative (TBC) prices, it is recalculated when the final price is confirmed.`,
       `运维为可选服务，每年费用为工作流实施费的 ${pct}%。如为参考价（待定），在最终价格确认后重新计算。`],
      [`Maintenance covers: (a) fixing a delivered Workflow that stops working as accepted at UAT; (b) changes needed when a YonSuite, YonBIP or NCC upgrade affects a delivered Workflow; (c) re-testing and adjusting delivered Workflows when Yonyou or its model provider retires or replaces the AI model in use; (d) changes needed when a connected third-party service, such as a marketplace, bank or email provider, changes its format or login, up to ${TC.thirdPartyDays} man-days a year; (e) tuning when a new layout of an already supported document type is not read correctly; and (f) how-to questions raised by ticket.`,
       `运维涵盖：(a) 已交付工作流无法按 UAT 验收结果运行时的修复；(b) YonSuite、YonBIP 或 NCC 升级影响已交付工作流时所需的调整；(c) 用友或其模型提供方停用或更换所用 AI 模型时，对已交付工作流的重新测试和调整；(d) 所连接的第三方服务（如电商平台、银行或邮件服务商）更改格式或登录方式时所需的调整，每年最多 ${TC.thirdPartyDays} 人天；(e) 已支持的单据类型出现新版式而无法正确识别时的调优；以及 (f) 通过工单提出的操作咨询。`],
      [`Maintenance does not cover the following, which Yonyou quotes separately at ${rate} per man-day: an AI model requested by the Client; new input sources, document types or fields; new features or reports; changes to the Client's organisation, processes, approval rules or master data; moving to another system or adding a channel; performance work due to higher volumes; data clean-up; errors caused by the Client's data; training; AI Box hardware; and Agents, which carry their own support under clause 10.`,
       `运维不包括以下各项，用友按每人天 ${rate} 另行报价：客户要求使用的 AI 模型；新的输入来源、单据类型或字段；新功能或报表；客户组织架构、流程、审批规则或主数据的变更；迁移到其他系统或新增渠道；因业务量增加而需要的性能优化；数据清理；因客户数据导致的错误；培训；AI 一体机硬件；以及智能体（其支持服务见第 10 条）。`],
      [`Support runs Monday to Friday, 9:00 to 18:00 Singapore time, excluding Singapore public holidays, by email or ticket. Yonyou aims to respond to Critical issues (a Workflow stopped, or posting wrong data) within the same business day, Major issues (partly working) by the next business day, and Minor issues within 3 business days. These are response targets, not fix times.`,
       `支持服务时间为新加坡时间周一至周五 9:00 至 18:00（新加坡公共假期除外），通过邮件或工单提供。用友的目标响应时间为：紧急问题（工作流停止运行或过账数据错误）当个工作日内；重要问题（部分功能可用）下一个工作日内；一般问题 3 个工作日内。以上为响应目标，而非修复时限。`],
      [`Maintenance applies to all of the Client's Workflows or none.`,
       `运维须覆盖客户的全部工作流，不可只选其中一部分。`],
      [`Support is reactive. Proactive monitoring is an optional service quoted separately.`,
       `支持服务为响应式。主动监控为可选服务，另行报价。`],
      [`If an ERP or third party removes a function a Workflow depends on, Yonyou proposes an alternative. A rebuild larger than a fix is quoted.`,
       `如 ERP 或第三方移除了工作流所依赖的功能，用友将提出替代方案。超出修复范围的重建另行报价。`],
      [`A Client who lets maintenance lapse can rejoin after a paid health check.`,
       `运维中断的客户，可在完成付费健康检查后重新加入。`],
    ] },
    { t: ["AI models", "AI 模型"], c: [
      [`Workflows run on AI models that Yonyou has certified: the standard model on the AI Box, or a Cloud AI model.`,
       `工作流运行在经用友认证的 AI 模型上：AI 一体机上的标准模型，或云端 AI 模型。`],
      [`When Yonyou or its model provider retires or replaces the model in use, adjusting delivered Workflows is covered by maintenance under clause 5.2(c).`,
       `当用友或其模型提供方停用或更换所用模型时，对已交付工作流的调整属于第 5.2(c) 条的运维范围。`],
      [`A change of model requested by the Client is quoted separately.`,
       `客户要求更换模型的，另行报价。`],
      [`A newer model may need more powerful hardware. Hardware upgrades are never included in maintenance.`,
       `较新的模型可能需要性能更强的硬件。硬件升级一律不包含在运维内。`],
      [`A different model may use more or fewer AU per run.`,
       `不同模型每次运行消耗的 AU 可能更多或更少。`],
    ] },
    { t: ["AI Box", "AI 一体机"], c: [
      [`Delivery lead times are estimates. Delays caused by the hardware supplier are not a breach by Yonyou.`,
       `交付周期为估计时间。因硬件供应商造成的延误不构成用友违约。`],
      [`Remote setup is included. Onsite installation is quoted separately.`,
       `包含远程部署。现场安装另行报价。`],
      [`The Client provides a suitable site: stable power with a UPS, cooling, a network connection and a secure location.`,
       `客户须提供合适的场地：配有 UPS 的稳定电源、散热、网络连接以及安全的放置地点。`],
      [`Ownership passes to the Client on full payment. Risk passes on delivery, and the Client insures the AI Box from then.`,
       `客户付清全款后取得所有权。风险自交付时转移，自此由客户为 AI 一体机投保。`],
      [`An AI Box found faulty within ${TC.doaDays} days of delivery is replaced.`,
       `交付后 ${TC.doaDays} 天内发现故障的 AI 一体机予以更换。`],
      [`The AI Box is covered by the maker's warranty for ${TC.boxWarrantyYears} year${TC.boxWarrantyYears === 1 ? "" : "s"} from delivery. Yonyou files warranty claims on the Client's behalf. Without Yonyou Care, shipping and re-setup after a repair are charged.`,
       `AI 一体机自交付起享有 ${TC.boxWarrantyYears} 年原厂保修。用友代客户提出保修申请。未购买 Yonyou Care 的，维修后的运输和重新部署另行收费。`],
      [`While an AI Box is under repair, Workflows that run on it pause. With the Client's written consent, they can switch to Cloud AI at the Client's own AU cost.`,
       `AI 一体机维修期间，运行在其上的工作流暂停。经客户书面同意，可切换至云端 AI，AU 费用由客户承担。`],
      [`Repairs or replacements outside warranty are quoted.`,
       `保修范围以外的维修或更换另行报价。`],
      [`The Client allows Yonyou secure remote access for support. Without it, support may take longer.`,
       `客户允许用友进行安全的远程访问以提供支持。否则，支持可能需要更长时间。`],
      [`Each AI Box is sized for about ${CONFIG.usersPerBox} concurrent users. This is a sizing guide, not a performance guarantee.`,
       `每台 AI 一体机按约 ${CONFIG.usersPerBox} 名并发用户配置。此为配置参考，并非性能保证。`],
      [`Hardware and models named in a quotation may be replaced by equivalents.`,
       `报价单中列明的硬件和模型可能以同等产品替换。`],
      [`The AI Box replaces the AI model layer only. The YonWork platform still needs an internet connection, and workflow orchestration and run logs stay on the platform.`,
       `AI 一体机仅替代 AI 模型层。YonWork 平台仍需联网，工作流编排和运行日志仍保存在平台上。`],
    ] },
    { t: ["Yonyou Care (optional)", "Yonyou Care（可选）"], c: [
      [`Yonyou Care costs ${sgd(TC.care).replace("S$", "SGD ")} per AI Box per year. It can be bought with the AI Box or within ${TC.careBuyDays} days of delivery, and renews yearly.`,
       `Yonyou Care 的费用为每台 AI 一体机每年 ${sgd(TC.care).replace("S$", "SGD ")}。可随 AI 一体机一同购买，或在交付后 ${TC.careBuyDays} 天内购买，每年续约。`],
      [`Yonyou Care covers: handling warranty claims with the maker; shipping both ways; a Cloud AI stand-in, with AU paid by Yonyou, until the AI Box is repaired or replaced; a replacement or loan unit if the AI Box is not repaired within ${TC.careRepairDays} business days; and re-setup of the model and Workflows.`,
       `Yonyou Care 涵盖：向原厂提出保修申请；往返运输；在 AI 一体机修复或更换前，以云端 AI 临时替代运行（AU 费用由用友承担）；如 AI 一体机在 ${TC.careRepairDays} 个工作日内未修复，提供替换机或借用机；以及模型和工作流的重新部署。`],
      [`The Cloud AI stand-in sends data to a cloud model, so it needs the Client's written consent, given with the Yonyou Care order. Without consent, Workflows pause during the repair.`,
       `云端 AI 临时替代会将数据发送至云端模型，因此须取得客户的书面同意，该同意随 Yonyou Care 订单一并提供。未获同意的，维修期间工作流暂停。`],
      [`Accidental damage, such as a drop, liquid or a power surge, is covered subject to the incident fee stated in the Yonyou Care order.`,
       `意外损坏（如跌落、进液或电涌）在保障范围内，但须支付 Yonyou Care 订单中列明的事故处理费。`],
      [`After the maker's warranty ends, Yonyou Care still covers shipping, the stand-in and re-setup. Parts are quoted.`,
       `原厂保修期满后，Yonyou Care 仍涵盖运输、临时替代和重新部署。零部件另行报价。`],
      [`Yonyou Care includes at most one replacement unit per year.`,
       `Yonyou Care 每年最多提供一台替换机。`],
      [`Yonyou Care does not cover theft or loss, an AI Box opened or modified by the Client, unapproved software, or use outside the site requirements in clause 7.3.`,
       `Yonyou Care 不涵盖：盗窃或遗失；经客户拆开或改装的 AI 一体机；未经批准的软件；或不符合第 7.3 条场地要求的使用。`],
    ] },
    { t: ["Implementation and acceptance", "实施与验收"], c: [
      [`Test cases and sample documents are agreed before the build.`,
       `测试用例和样本单据须在开发前确定。`],
      [`Requirements are fixed when the specification is signed off. Later changes are change requests at ${rate} per man-day.`,
       `需求在规格说明书签署确认后锁定。之后的变更按变更请求处理，每人天 ${rate}。`],
      [`UAT is accepted on the Client's sign-off, or ${TC.acceptDays} business days after UAT handover if no Critical defect is reported, or on first production use, whichever comes first.`,
       `UAT 在以下情形中最早发生者时视为验收通过：客户签署确认；UAT 移交后 ${TC.acceptDays} 个工作日内未报告紧急缺陷；或首次用于生产环境。`],
      [`If Go-live is delayed by the Client for more than ${TC.deemedGoLiveDays} days after UAT acceptance, Go-live is deemed to have taken place.`,
       `如因客户原因在 UAT 验收后延迟上线超过 ${TC.deemedGoLiveDays} 天，视为已上线。`],
      [`Yonyou fixes defects reported within ${TC.warrantyDays} days after Go-live at no charge, whether or not the Client takes maintenance.`,
       `上线后 ${TC.warrantyDays} 天内报告的缺陷，无论客户是否购买运维，用友均免费修复。`],
      [`Indicative (TBC) prices are confirmed in writing after scoping. If a final price is more than ${TC.tbcTolerance}% above the indicative price, the Client may drop that Workflow without charge for it.`,
       `参考价（待定）在确认范围后以书面形式确认。如最终价格比参考价高出 ${TC.tbcTolerance}% 以上，客户可放弃该工作流，且无需为其付费。`],
      [`The Client provides API access, a test environment, sample data, a named project owner and timely testing. Delays caused by the Client are not delays by Yonyou.`,
       `客户须提供 API 访问权限、测试环境、样本数据和指定的项目负责人，并及时完成测试。因客户造成的延误不视为用友的延误。`],
      [`If the Client does not respond for ${TC.pauseDays} days, the project is paused, work done is invoiced, and the restart is rescheduled.`,
       `如客户 ${TC.pauseDays} 天未回复，项目将暂停，已完成的工作予以开票，并重新安排启动时间。`],
      [`Timelines and man-day figures are estimates based on Yonyou's rapid implementation method. Work beyond the agreed scope is quoted separately.`,
       `时间表和人天数为基于用友快速实施方法的估算。超出约定范围的工作另行报价。`],
      [`If the agreement ends for reasons attributable to the Client, the Client pays for the confirmed man-days delivered.`,
       `如因客户原因终止协议，客户须支付已交付的确认人天费用。`],
      [`If Yonyou cannot meet the agreed requirements through its own fault, the parties agree a fair refund or adjustment in good faith, capped at 25% of the implementation fees paid.`,
       `如因用友自身过失未能满足约定需求，双方本着诚信原则协商合理的退款或调整，上限为已付实施费的 25%。`],
    ] },
    { t: ["Agents", "智能体"], c: [
      [`Agents are available on YonSuite (YS), YonBIP (YB) and NC Cloud (NCC). Every Client subscribes to at least one Agent.`,
       `智能体适用于 YonSuite（YS）、YonBIP（YB）和 NC Cloud（NCC）。每位客户须订阅至少一个智能体。`],
      [`The yearly Agent fee includes setup, configuration within the scope agreed for that Agent, support, and fixes needed after YonSuite, YonBIP or NCC upgrades.`,
       `智能体年费包含部署、该智能体约定范围内的配置、支持服务，以及 YonSuite、YonBIP 或 NCC 升级后所需的修复。`],
      [`Agents use the Client's AI Box or Cloud AI. AU used by Agents are charged as normal.`,
       `智能体使用客户的 AI 一体机或云端 AI。智能体消耗的 AU 照常计费。`],
      [`Agents support the ERP versions on Yonyou's supported list.`,
       `智能体支持用友支持列表中的 ERP 版本。`],
      [`If the Client moves to an ERP other than YonSuite, YonBIP or NCC, Agents end at the end of the term. Moving Workflows to the new system is quoted.`,
       `如客户迁移到 YonSuite、YonBIP 或 NCC 以外的 ERP，智能体于当期期满时终止。将工作流迁移到新系统另行报价。`],
    ] },
    { t: ["Cloud AI units (AU)", "云端 AI 点数（AU）"], c: [
      [`AU are prepaid in packs of ${CONFIG.auPerPack.toLocaleString("en-SG")} AU at ${sgd(CONFIG.auPack).replace("S$", "SGD ")} per pack.`,
       `AU 按包预付，每包 ${CONFIG.auPerPack.toLocaleString("en-SG")} AU，价格为每包 ${sgd(CONFIG.auPack).replace("S$", "SGD ")}。`],
      [`AU are valid for ${TC.auValidMonths} months from each top-up and are not refundable.`,
       `AU 自每次充值起 ${TC.auValidMonths} 个月内有效，不予退款。`],
      [`Workflows that use Cloud AI pause when the AU balance reaches zero. The Client can top up at any time.`,
       `AU 余额为零时，使用云端 AI 的工作流暂停。客户可随时充值。`],
      [`Estimates of AU usage are not guarantees. Usage depends on document size, volume and model.`,
       `AU 用量估算不构成保证。实际用量取决于单据大小、业务量和模型。`],
      [`Yonyou may change the AU price with 30 days' notice. AU already bought keep their value.`,
       `用友可提前 30 天通知调整 AU 价格。已购买的 AU 价值不变。`],
    ] },
    { t: ["AI output and responsibility", "AI 输出与责任"], c: [
      [`AI output is a draft. The Client reviews and approves it before it is posted to the ERP, sent to third parties or used to make payments.`,
       `AI 输出为草稿。在过账到 ERP、发送给第三方或用于付款之前，须由客户审核和批准。`],
      [`Where the Client chooses automatic actions, the rules, such as confidence levels and amount limits, are set out in the Workflow specification and signed off by the Client. The Client is responsible for outcomes within those rules.`,
       `如客户选择自动执行，相关规则（如置信度和金额上限）须在工作流规格说明书中列明，并由客户签署确认。客户对这些规则范围内的结果负责。`],
      [`YonWork does not submit payments to banks. It prepares payment files for the Client to approve and upload.`,
       `YonWork 不会向银行提交付款，而是生成付款文件，由客户审批并上传。`],
      [`Yonyou does not guarantee an accuracy rate. Systematic errors are fixed under clauses 5 and 9.5.`,
       `用友不保证准确率。系统性错误按第 5 条和第 9.5 条修复。`],
      [`The Client is responsible for the accuracy of its own data, such as master data and prices.`,
       `客户对其自身数据（如主数据和价格）的准确性负责。`],
    ] },
    { t: ["Liability", "责任"], c: [
      [`Yonyou's total liability under the agreement is limited to the fees the Client paid in the ${TC.liabilityMonths} months before the claim.`,
       `用友在本协议下的全部责任，以客户在索赔前 ${TC.liabilityMonths} 个月内已支付的费用为限。`],
      [`Yonyou is not liable for indirect or consequential loss, including lost profit, lost revenue or business interruption.`,
       `用友不对间接或后果性损失承担责任，包括利润损失、收入损失或业务中断。`],
      [`Yonyou is not liable for outages of the YonWork platform, AI model providers, the Client's ERP or other third-party services, and no service credits apply.`,
       `用友不对 YonWork 平台、AI 模型提供方、客户 ERP 或其他第三方服务的中断承担责任，且不提供服务赔偿（service credits）。`],
      [`Nothing in these terms limits liability that cannot be limited by law.`,
       `本条款中的任何内容均不限制依法不得限制的责任。`],
    ] },
    { t: ["Intellectual property, data and confidentiality", "知识产权、数据与保密"], c: [
      [`Yonyou owns the Workflows, Agents and related know-how, and may reuse them. The Client may use them while its subscription is active.`,
       `工作流、智能体及相关专有技术归用友所有，用友可重复使用。客户在订阅有效期内可以使用。`],
      [`The Client owns its data and the outputs produced from it.`,
       `客户拥有其数据及由其数据生成的输出。`],
      [`Yonyou uses Client data only to deliver and support the service, and does not use it to train AI models.`,
       `用友仅为提供和支持服务而使用客户数据，不会将其用于训练 AI 模型。`],
      [`Client data is processed by the YonWork platform and by the AI model in use: the AI Box on the Client's premises, or a Cloud AI provider. Details of providers and processing locations are available on request.`,
       `客户数据由 YonWork 平台和所用 AI 模型处理，即客户场所内的 AI 一体机，或云端 AI 提供方。提供方及处理地点的详情可应要求提供。`],
      [`Yonyou processes personal data on the Client's behalf in line with Singapore's Personal Data Protection Act, protects it, and notifies the Client of a data breach without undue delay.`,
       `用友代表客户依照新加坡《个人数据保护法》（PDPA）处理个人数据，加以保护，并在发生数据泄露时及时通知客户，不作无故拖延。`],
      [`System credentials are kept in the platform's configuration, never in Workflow files.`,
       `系统凭据保存在平台配置中，绝不写入工作流文件。`],
      [`Each party keeps the other's confidential information confidential.`,
       `双方均须对另一方的保密信息予以保密。`],
      [`Yonyou may describe a solution without naming the Client. Naming the Client needs its written consent.`,
       `用友可在不提及客户名称的情况下介绍解决方案。提及客户名称须取得客户的书面同意。`],
    ] },
    { t: ["Termination and end of service", "终止与服务结束"], c: [
      [`Either party may end the agreement if the other breaches it and does not remedy the breach within ${TC.cureDays} days of written notice.`,
       `如一方违约，且在收到书面通知后 ${TC.cureDays} 天内未予纠正，另一方可终止本协议。`],
      [`Yearly fees are not refundable. Implementation work already done is payable.`,
       `年费不予退还。已完成的实施工作须付款。`],
      [`When the agreement ends, licences, Workflows and Agents stop. Records already posted in the Client's ERP remain. The Client can export its data for ${TC.exportDays} days, after which it is deleted.`,
       `协议终止后，用户许可、工作流和智能体停止运行。已过账到客户 ERP 的记录保留。客户可在 ${TC.exportDays} 天内导出数据，之后数据将被删除。`],
      [`The Client keeps any AI Box it has paid for in full.`,
       `客户已全额付款的 AI 一体机归客户所有。`],
      [`Help with moving to another provider is quoted.`,
       `协助迁移至其他服务商另行报价。`],
    ] },
    { t: ["General", "一般条款"], c: [
      [`Neither party is liable for delay or failure caused by events beyond its reasonable control.`,
       `任何一方均不对超出其合理控制范围的事件所造成的延误或未能履行承担责任。`],
      [`These terms are governed by Singapore law, and the courts of Singapore have jurisdiction.`,
       `本条款受新加坡法律管辖，新加坡法院拥有管辖权。`],
      [`Yonyou may update these terms. The version referred to in a signed quotation applies until that term's renewal.`,
       `用友可更新本条款。已签署报价单中引用的版本适用至该期限续约为止。`],
    ] },
  ];
}

/* FAQ: [question EN, question ZH, answer EN, answer ZH, Terms section] */
function faqData() {
  const pct = Math.round(CONFIG.maintRate * 100), md = sgd(CONFIG.rate), care = sgd(TC.care);
  const au = `${sgd(CONFIG.auPack)} per ${CONFIG.auPerPack.toLocaleString("en-SG")} AU`, auZh = `每 ${CONFIG.auPerPack.toLocaleString("en-SG")} AU ${sgd(CONFIG.auPack)}`;
  return [
    { id: "pricing", t: ["Pricing and billing", "价格与付款"], qs: [
      ["Do prices include GST?", "价格含消费税（GST）吗？",
       "No. All prices are in Singapore dollars and exclude GST, which is added where applicable.",
       "不含。所有价格以新元计，不含消费税，适用时另行加收。", 2],
      ["When will we be invoiced?", "什么时候开票？",
       `Yearly fees (licences, agents, maintenance) are invoiced on signing. The AI Box and the starting AU top-up are invoiced in full on signing. Workflow implementation is invoiced 50% on signing, 30% at UAT acceptance and 20% at go-live. Invoices are due within ${TC.payDays} days.`,
       `年费（用户许可、智能体、运维）于签约时开票。AI 一体机和首次 AU 充值于签约时全额开票。工作流实施费按签约 50%、UAT 验收 30%、上线 20% 开票。发票须在 ${TC.payDays} 天内付款。`, 2],
      ["We pay for maintenance at signing, but it starts at go-live. Do we lose those months?", "运维费签约时支付，但上线后才开始，中间的月份会浪费吗？",
       "No. The first 12 months of maintenance and agents count from go-live, not from signing.",
       "不会。运维和智能体的首个 12 个月从上线日起算，而非签约日。", 2],
      [`Is the ${CONFIG.years}-year total a fixed price?`, `${CONFIG.years} 年总投资是固定价格吗？`,
       `It's an estimate at current prices. Recurring prices are fixed for the first ${TC.priceFixMonths} months; renewals use the list price then in force, notified at least ${TC.priceNotice} days ahead.`,
       `这是按现行价格的估算。经常性费用首 ${TC.priceFixMonths} 个月价格固定；续约时按届时价目表计价，并至少提前 ${TC.priceNotice} 天通知。`, 4],
      ["What if our EDG or PSG grant isn't approved?", "如果 EDG 或 PSG 补助未获批怎么办？",
       "The agreement and payment terms don't depend on grant approval. We provide the invoices and documents your claim needs.",
       "合同和付款条件不以补助获批为前提。我们会提供申领所需的发票和文件。", 2],
      ["What happens if a payment is late?", "逾期付款会怎样？",
       `If an invoice is more than ${TC.suspendDays} days overdue, licences, workflows and agents may be suspended until it is paid.`,
       `发票逾期超过 ${TC.suspendDays} 天，用户许可、工作流和智能体可能被暂停，直至付清。`, 2],
    ] },
    { id: "licences", t: ["Licences", "用户许可"], qs: [
      ["Is a licence per person?", "用户许可按人计算吗？",
       "Yes. Each licence is for one named user and can't be shared. You can reassign it when someone leaves.",
       "是的。每个许可对应一位指定用户，不可共用；员工离职时可转给他人。", 3],
      ["Can we add or remove users during the year?", "年中可以增减用户吗？",
       "Added users are charged pro rata to your renewal date, so everyone renews together. Reductions take effect at renewal; there are no mid-term refunds.",
       "新增用户按比例计费至续约日，所有用户同时续约。减少用户于续约时生效，期中不退款。", 3],
      ["How many users can one AI Box serve?", "一台 AI 一体机可供多少用户使用？",
       `About ${CONFIG.usersPerBox} concurrent users. That's a sizing guide, not a guarantee; heavier workflows may need more boxes.`,
       `约 ${CONFIG.usersPerBox} 位同时在线用户。这是配置建议而非性能保证；负载较重的工作流可能需要更多台。`, 7],
    ] },
    { id: "maintenance", t: ["Maintenance and support", "运维与支持"], qs: [
      ["What does maintenance cover?", "运维包含什么？",
       `Fixing delivered workflows that stop working as accepted at UAT; changes needed when a YonSuite, YonBIP or NCC upgrade affects them; re-testing when the AI model in use is retired or replaced; third-party format or login changes (marketplaces, banks, email) up to ${TC.thirdPartyDays} man-days a year; tuning for new layouts of documents we already read; and how-to questions by ticket. It costs ${pct}% of the workflow fee per year.`,
       `已交付工作流无法按 UAT 验收结果运行时的修复；YonSuite、YonBIP 或 NCC 升级影响工作流时所需的调整；所用 AI 模型停用或更换时的重新测试；第三方（电商平台、银行、邮箱）格式或登录方式变化，每年最多 ${TC.thirdPartyDays} 人天；已支持单据出现新版式时的调优；以及通过工单提出的操作咨询。费用为每年工作流费用的 ${pct}%。`, 5],
      ["What isn't covered?", "哪些不在运维范围内？",
       `A new AI model you ask for, new input sources or document types, new features or reports, changes to your organisation or processes, moving to another system, performance work for higher volumes, data clean-up and training. These are quoted at ${md} per man-day.`,
       `您要求更换的新 AI 模型、新的输入来源或单据类型、新功能或报表、贵司组织或流程变更、迁移到其他系统、业务量增长带来的性能优化、数据清理和培训。以上按每人天 ${md} 另行报价。`, 5],
      ["When can we reach support, and how fast do you respond?", "何时可以联系支持？响应有多快？",
       "Monday to Friday, 9:00–18:00 Singapore time, by email or ticket. We aim to respond to Critical issues the same business day, Major issues by the next business day and Minor issues within 3 business days. These are response targets, not fix times.",
       "新加坡时间周一至周五 9:00–18:00，通过邮件或工单。紧急问题目标当个工作日响应，重要问题下一个工作日，一般问题 3 个工作日内。以上为响应目标，而非修复时限。", 5],
      ["Can we take maintenance for some workflows only?", "可以只为部分工作流购买运维吗？",
       "No. Maintenance covers all your workflows or none, because workflows often share parts.",
       "不可以。运维须覆盖全部工作流或全部不含，因为工作流之间常有共用部分。", 5],
      ["We didn't take maintenance and found a bug after go-live. Is the fix free?", "没有购买运维，上线后发现问题，修复免费吗？",
       `Yes, for defects reported within ${TC.warrantyDays} days after go-live. After that, fixes are quoted.`,
       `上线后 ${TC.warrantyDays} 天内报告的缺陷免费修复，之后另行报价。`, 9],
    ] },
    { id: "models", t: ["AI models", "AI 模型"], qs: [
      ["Which AI model runs our workflows?", "工作流使用哪个 AI 模型？",
       "A model Yonyou has certified: the standard model on the Enterprise AI Box, or a Cloud AI model.",
       "由用友认证的模型：企业级 AI 一体机上的标准模型，或云端 AI 模型。", 6],
      ["If the AI model is retired or replaced, do we pay to adjust our workflows?", "AI 模型停用或更换时，调整工作流要收费吗？",
       "Not if you have maintenance: re-testing and adjusting delivered workflows is covered. If you ask for a different model yourself, the work is quoted, and a newer model may need more powerful hardware.",
       "如已购买运维则不收费：已交付工作流的重新测试和调整包含在运维中。如您主动要求更换模型，相关工作另行报价，且新模型可能需要性能更强的硬件。", 6],
    ] },
    { id: "box", t: ["AI Box and Yonyou Care", "AI 一体机与 Yonyou Care"], qs: [
      ["What happens if the AI Box breaks?", "AI 一体机坏了怎么办？",
       `It's covered by the maker's warranty for ${TC.boxWarrantyYears} year${TC.boxWarrantyYears === 1 ? "" : "s"} from delivery, and we file the claim for you. While it's under repair, workflows on the box pause; with your consent they can switch to Cloud AI at your own AU cost. Without Yonyou Care, shipping and re-setup are charged.`,
       `自交付起享有 ${TC.boxWarrantyYears} 年原厂保修，我们代为提出保修申请。维修期间，运行在一体机上的工作流暂停；经您同意，可切换到云端 AI，AU 费用由您承担。未购买 Yonyou Care 时，运输和重新部署另行收费。`, 7],
      ["What is Yonyou Care?", "什么是 Yonyou Care？",
       `An optional plan at ${care} per AI Box per year. We handle the warranty claim and shipping, run your workflows on Cloud AI at our cost until the box is repaired or replaced, replace or lend a unit if repair takes more than ${TC.careRepairDays} business days, and set everything up again.`,
       `可选服务，每台 AI 一体机每年 ${care}。我们负责保修申请和往返运输，在一体机修复或更换前以云端 AI 运行您的工作流（费用由我们承担），维修超过 ${TC.careRepairDays} 个工作日则提供替换机或借用机，并完成重新部署。`, 8],
      ["When can we buy Yonyou Care, and what does it exclude?", "何时可以购买 Yonyou Care？哪些情况不保？",
       `With the AI Box or within ${TC.careBuyDays} days of delivery. It excludes theft or loss, a box opened or modified by you, unapproved software, and use outside the site requirements. Accidental damage is covered subject to an incident fee.`,
       `购买一体机时或交付后 ${TC.careBuyDays} 天内。不包括盗窃或遗失、自行拆开或改装、安装未经认可的软件，以及不符合场地要求的使用。意外损坏可保，但需支付单次事故费用。`, 8],
      ["Who owns the AI Box, and what does it need on site?", "AI 一体机归谁所有？现场需要什么条件？",
       "You own it once it's paid in full; it's at your risk from delivery, so please insure it. It needs stable power with a UPS, cooling, a network connection, a secure location and remote access for support.",
       "付清全款后归您所有；交付后风险由您承担，请为其投保。需要稳定电源及 UPS、散热、网络连接、安全的放置位置，并允许远程支持访问。", 7],
      ["Does the AI Box work without the internet?", "AI 一体机可以离线运行吗？",
       "No. The box replaces only the AI model layer. The YonWork platform still needs the internet, and workflow orchestration and logs stay on the platform.",
       "不可以。一体机仅替代 AI 模型推理层，YonWork 平台仍需联网，工作流编排和运行日志仍保留在平台上。", 7],
    ] },
    { id: "cloud", t: ["Cloud AI units", "云端 AI 点数"], qs: [
      ["How do AI Units (AU) work?", "AI 点数（AU）如何计费？",
       `AU are prepaid at ${au} and used each time a workflow calls Cloud AI. They're valid for ${TC.auValidMonths} months from each top-up and aren't refundable. Usage estimates aren't guarantees.`,
       `AU 预付购买，${auZh}，工作流每次调用云端 AI 时扣除。每次充值的 AU 有效期 ${TC.auValidMonths} 个月，不予退款。用量估算不作保证。`, 11],
      ["What happens when our AU run out?", "AU 用完会怎样？",
       "Workflows that use Cloud AI pause until you top up. You can top up at any time.",
       "使用云端 AI 的工作流会暂停，直至充值。您可随时充值。", 11],
      ["Where does our data go with Cloud AI?", "使用云端 AI 时，数据会传到哪里？",
       "It's processed by the YonWork platform and Yonyou's Cloud AI provider. Provider and processing-location details are available on request. If your data must stay on site, choose the Enterprise AI Box.",
       "数据由 YonWork 平台和用友选定的云端 AI 服务商处理。服务商及处理地点信息可应要求提供。如数据须留在本地，请选择企业级 AI 一体机。", 14],
    ] },
    { id: "agents", t: ["Agents", "智能体"], qs: [
      ["What does the yearly agent fee include?", "智能体年费包含什么？",
       "Setup, configuration within the agreed scope, support, and fixes after YonSuite, YonBIP or NCC upgrades. The AI the agent uses runs on your AI Box or Cloud AI, and AU are charged as normal.",
       "部署、约定范围内的配置、支持服务，以及 YonSuite、YonBIP 或 NCC 升级后的修复。智能体使用的 AI 运行在您的一体机或云端 AI 上，AU 照常计费。", 10],
    ] },
    { id: "implementation", t: ["Implementation", "实施与验收"], qs: [
      ["When is UAT accepted?", "UAT 何时视为验收？",
       `When you sign off, or ${TC.acceptDays} business days after UAT handover if no Critical defect is reported, or on first production use, whichever comes first.`,
       `您签字确认时；或 UAT 交付后 ${TC.acceptDays} 个工作日内未报告紧急缺陷；或首次正式使用时，以最早者为准。`, 9],
      ["What does \"~\" or \"TBC\" on a price mean?", "价格上的「~」或「待定」是什么意思？",
       `It's an indicative price, confirmed in writing after scoping. If the final price is more than ${TC.tbcTolerance}% above it, you can drop that workflow at no charge for it.`,
       `表示参考价，确认范围后书面确定。如最终价格高出参考价 ${TC.tbcTolerance}% 以上，您可取消该工作流且无需支付其费用。`, 9],
      ["Can we change requirements during the build?", "开发过程中可以修改需求吗？",
       `Requirements are fixed at specification sign-off. Later changes are change requests at ${md} per man-day.`,
       `需求在规格确认时冻结，之后的变更按每人天 ${md} 作为变更请求处理。`, 9],
    ] },
    { id: "data", t: ["Data and security", "数据与安全"], qs: [
      ["Who owns the workflows and our data?", "工作流和数据归谁所有？",
       "Yonyou owns the workflows and agents and may reuse them; you can use them while your subscription is active. You own your data and the outputs.",
       "工作流和智能体归用友所有，用友可重复使用；订阅期内您可使用。您的数据及产出归您所有。", 14],
      ["Do you train AI models on our data?", "你们会用我们的数据训练 AI 模型吗？",
       "Yonyou doesn't. We use your data only to deliver and support the service, in line with Singapore's PDPA.",
       "用友不会。我们仅为提供和支持服务而使用您的数据，并遵守新加坡《个人数据保护法》（PDPA）。", 14],
      ["Can the AI post wrong entries or pay the wrong amount?", "AI 会不会录错账或付错款？",
       "AI output is a draft you approve before it's posted, sent or paid. Automatic actions run only under rules you sign off in the workflow specification, and YonWork never sends payments to a bank; it prepares the file for you to upload.",
       "AI 输出均为草稿，须经您批准后才会入账、发送或付款。自动操作仅按您在工作流规格中确认的规则执行；YonWork 从不直接向银行付款，只生成付款文件供您上传。", 12],
      ["Will you name us as a client?", "你们会公开我们的客户名称吗？",
       "Only with your written consent. Otherwise we describe the solution without naming you.",
       "只有在获得您书面同意后才会。否则我们只介绍方案，不提及贵司名称。", 14],
    ] },
    { id: "contract", t: ["Contract", "合同"], qs: [
      ["How long is the contract, and how do we stop it?", "合同期多长？如何终止？",
       `12 months, renewing yearly unless either side gives written notice at least ${TC.renewNotice} days before renewal. Yearly fees aren't refundable.`,
       `12 个月，到期自动续约一年，除非任一方在续约前至少 ${TC.renewNotice} 天书面通知。年费不予退还。`, 4],
      ["What happens when we leave?", "终止合作后会怎样？",
       `Licences, workflows and agents stop. Records already in your ERP stay. You can export your data for ${TC.exportDays} days, after which it's deleted. You keep any AI Box you've paid for.`,
       `用户许可、工作流和智能体停止运行，已入账到 ERP 的记录保留。您可在 ${TC.exportDays} 天内导出数据，之后数据将被删除。已付清的 AI 一体机归您所有。`, 15],
    ] },
  ];
}

const termRef = n => `<button class="tlink" data-tref="${n}">${zh() ? `条款第 ${n} 节` : `Terms §${n}`}</button>`;

function renderFaq() {
  const i = zh() ? 1 : 0, q = (S.faqQ || "").trim().toLowerCase(), cats = faqData();
  const input = $("faqQ");
  input.placeholder = t("faqSearch");
  if (document.activeElement !== input) input.value = S.faqQ || "";
  const html = cats.map(c => {
    const items = c.qs.filter(x => !q || `${x[i]} ${x[i + 2]}`.toLowerCase().includes(q));
    if (!items.length) return "";
    return `<section class="glass card faqcat" id="fq-${c.id}"><h3>${esc(c.t[i])}</h3>${items.map(x =>
      `<details class="qa"${q ? " open" : ""}><summary>${esc(x[i])}</summary><div class="ans">${esc(x[i + 2])} ${termRef(x[4])}</div></details>`).join("")}</section>`;
  }).join("");
  $("faqList").innerHTML = html || `<div class="glass card empty">${t("faqNone")}</div>`;
  $("faqToc").innerHTML = cats.map(c => `<button data-goto-id="fq-${c.id}"><i>${c.qs.length}</i><span>${esc(c.t[i])}</span></button>`).join("");
}

function renderTerms() {
  const secs = termsData(), tl = p => L(p[0], p[1]);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const [d, mon, y] = TC.effective.split(" "), effZh = `${y} 年 ${MONTHS.indexOf(mon) + 1} 月 ${d} 日`;
  $("termsToc").innerHTML = secs.map((s, n) => `<button data-goto-id="t-${n + 1}"><i>${n + 1}</i><span>${esc(tl(s.t))}</span></button>`).join("");
  $("termsDoc").innerHTML = `<h2>${L("YonWork Terms and Conditions", "YonWork 条款与条件")}</h2>
    <div class="meta"><span>${L(`Version ${esc(TC.version)}`, `版本 ${esc(TC.version)}`)}</span><span>·</span><span>${L(`Effective ${esc(TC.effective)}`, `生效日期 ${effZh}`)}</span><span>·</span><span>Yonyou Network Technology (Singapore) Private Limited</span>
      <button class="btn noprint" data-print>${L("Print or save as PDF", "打印或另存为 PDF")}</button></div>
    ${zh() ? `<div class="zhnote">本中文版本仅供参考。如中英文版本有任何不一致，以英文版本为准。</div>` : ""}
    ${secs.map((s, n) => `<section id="t-${n + 1}"><h3>${n + 1}. ${esc(tl(s.t))}</h3><ol>${s.c.map((c, k) =>
      `<li><b>${n + 1}.${k + 1}</b><span>${esc(tl(c))}</span></li>`).join("")}</ol></section>`).join("")}`;
}

let docsKey = "";
function renderDocs(view) {
  const key = `${view}|${zh() ? "zh" : "en"}|${view === "faq" ? S.faqQ : ""}`;
  if (key === docsKey) return;
  docsKey = key;
  if (view === "faq") renderFaq(); else if (view === "terms") renderTerms();
}


// ---- Excel quotation (.xlsx written by hand: no library, works offline) ----
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const xesc = s => String(s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
  .replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

/** Stored (uncompressed) zip: [{ name, text }] → Blob. */
function zipBlob(files) {
  const enc = new TextEncoder(), parts = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
    h.setUint16(12, 0x0021, true); h.setUint32(14, crc, true);
    h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint16(14, 0x0021, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
    c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
    central.push(new Uint8Array(c.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const size = central.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, size, true); e.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: XLSX_MIME });
}

/** Cell styles, de-duplicated into styles.xml. */
function StyleBook() {
  const fonts = ['<font><sz val="10"/><color rgb="FF1E1A2B"/><name val="Arial"/></font>'];
  const fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
  const borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>'];
  const numFmts = [], xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'], cache = new Map();
  const add = (arr, x) => { let i = arr.indexOf(x); if (i < 0) { arr.push(x); i = arr.length - 1; } return i; };
  return {
    id(o = {}) {
      const key = JSON.stringify(o);
      if (cache.has(key)) return cache.get(key);
      const font = add(fonts, `<font>${o.b ? "<b/>" : ""}${o.i ? "<i/>" : ""}<sz val="${o.sz || 10}"/><color rgb="FF${o.color || "1E1A2B"}"/><name val="Arial"/></font>`);
      const fill = o.fill ? add(fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${o.fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
      const side = n => `<${n} style="thin"><color rgb="FFDCDCE2"/></${n}>`;
      const border = o.border ? add(borders, `<border>${side("left")}${side("right")}${side("top")}${side("bottom")}<diagonal/></border>`) : 0;
      const fmt = o.fmt ? 164 + add(numFmts, o.fmt) : 0;
      xfs.push(`<xf numFmtId="${fmt}" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"${fmt ? ' applyNumberFormat="1"' : ""}>`
        + `<alignment horizontal="${o.h || "general"}" vertical="${o.v || "center"}"${o.wrap ? ' wrapText="1"' : ""}/></xf>`);
      cache.set(key, xfs.length - 1);
      return xfs.length - 1;
    },
    xml() {
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        + (numFmts.length ? `<numFmts count="${numFmts.length}">${numFmts.map((f, i) => `<numFmt numFmtId="${164 + i}" formatCode="${xesc(f)}"/>`).join("")}</numFmts>` : "")
        + `<fonts count="${fonts.length}">${fonts.join("")}</fonts><fills count="${fills.length}">${fills.join("")}</fills>`
        + `<borders count="${borders.length}">${borders.join("")}</borders>`
        + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        + `<cellXfs count="${xfs.length}">${xfs.join("")}</cellXfs>`
        + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    },
  };
}

const colName = c => String.fromCharCode(64 + c);   // A..H is all we use
const ref = (r, c) => colName(c) + r;

/** One worksheet: cells, merges, row heights. */
function SheetBook(styles) {
  const rows = new Map(), merges = [], heights = new Map();
  const put = (r, c, xml) => { if (!rows.has(r)) rows.set(r, new Map()); rows.get(r).set(c, xml); };
  const has = (r, c) => rows.has(r) && rows.get(r).has(c);
  const sheet = {
    /** v: string | number | null | { rich: [{ t, b }] }; f: formula without "=". */
    cell(r, c, v, style = {}, f) {
      const s = styles.id(style), at = `r="${ref(r, c)}" s="${s}"`;
      if (f != null) put(r, c, `<c ${at}${typeof v === "string" ? ' t="str"' : ""}><f>${xesc(f)}</f><v>${xesc(v ?? 0)}</v></c>`);
      else if (typeof v === "number") put(r, c, `<c ${at}><v>${v}</v></c>`);
      else if (v && v.rich) put(r, c, `<c ${at} t="inlineStr"><is>${v.rich.map(p =>
        `<r><rPr>${p.b ? "<b/>" : ""}<sz val="10"/><color rgb="FF${p.color || style.color || "1E1A2B"}"/><rFont val="Arial"/></rPr><t xml:space="preserve">${xesc(p.t)}</t></r>`).join("")}</is></c>`);
      else if (v != null && v !== "") put(r, c, `<c ${at} t="inlineStr"><is><t xml:space="preserve">${xesc(v)}</t></is></c>`);
      else put(r, c, `<c ${at}/>`);
      return sheet;
    },
    /** Merge and give every covered cell the same style, so borders and fills run across. */
    merge(r1, c1, r2, c2, style = {}) {
      for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (!has(r, c)) sheet.cell(r, c, null, style);
      if (r1 !== r2 || c1 !== c2) merges.push(`${ref(r1, c1)}:${ref(r2, c2)}`);
      return sheet;
    },
    height(r, h) { heights.set(r, h); return sheet; },
    xml(widths, lastRow) {
      const rowsXml = [...rows.keys()].sort((a, b) => a - b).map(r => {
        const cells = [...rows.get(r).entries()].sort((a, b) => a[0] - b[0]).map(e => e[1]).join("");
        const h = heights.get(r);
        return `<row r="${r}"${h ? ` ht="${h}" customHeight="1"` : ""}>${cells}</row>`;
      }).join("");
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        + '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
        + `<dimension ref="A1:H${lastRow}"/>`
        + '<sheetViews><sheetView workbookViewId="0" showGridLines="0" zoomScale="100"/></sheetViews>'
        + '<sheetFormatPr defaultRowHeight="15"/>'
        + `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>`
        + `<sheetData>${rowsXml}</sheetData>`
        + (merges.length ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>` : "")
        + '<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>'
        + '<pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/>'
        + "</worksheet>";
    },
  };
  return sheet;
}

/** Row height for wrapped text spread over a merge `chars` characters wide. */
function wrapHeight(text, chars, min = 18) {
  const lines = String(text).split("\n").reduce((n, line) => n + Math.max(1, Math.ceil(line.length / chars)), 0);
  return Math.max(min, Math.round(lines * 12.6 + 5));
}

const XL = {
  violet: "C8102E", deep: "A00D25", lav: "F2F2F4", lav2: "FAFAFB", lav3: "EDEDF0", muted: "6B6B73", ink: "1E1A2B",
  money: '#,##0.00;-#,##0.00;"-"', md: '0.0#;-0.0#;"-"', qty: "#,##0",
};

function buildQuotationXlsx() {
  const T = totals(), c = S.client, now = new Date();
  const company = c.company.trim() || "the client";
  const companys = /s$/i.test(company) ? company + "'" : company + "'s";
  const styles = StyleBook(), sh = SheetBook(styles);
  const st = {
    title: { b: 1, sz: 20, color: XL.violet, h: "center" },
    label: { b: 1 }, value: {}, date: { fmt: "dd mmmm yyyy", h: "left" },
    section: { b: 1, sz: 11, color: XL.violet, border: 1 },
    th: { b: 1, fill: XL.lav, border: 1, h: "center", wrap: 1 },
    sn: { border: 1, h: "center", v: "top" },
    desc: { border: 1, wrap: 1, v: "top" },
    qty: { border: 1, h: "center", v: "top", fmt: XL.qty },
    md: { border: 1, h: "center", v: "top", fmt: XL.md },
    money: { border: 1, v: "top", fmt: XL.money },
    tbc: { border: 1, v: "top", h: "right", b: 1, color: XL.violet },
    sub: { b: 1, fill: XL.lav2, border: 1 },
    subMd: { b: 1, fill: XL.lav2, border: 1, h: "center", fmt: '0.0#" man-days"' },
    subMoney: { b: 1, fill: XL.lav2, border: 1, fmt: XL.money },
    note: { i: 1, wrap: 1, fill: XL.lav2, border: 1, v: "top", color: XL.muted },
    group: { b: 1, color: XL.violet, border: 1 },
    line: { border: 1 }, lineMoney: { border: 1, fmt: XL.money },
    key: { b: 1, fill: XL.lav3, border: 1 }, keyMoney: { b: 1, fill: XL.lav3, border: 1, fmt: XL.money },
    grand: { b: 1, color: XL.violet, fill: XL.lav3, border: 1 }, grandMoney: { b: 1, color: XL.violet, fill: XL.lav3, border: 1, fmt: XL.money },
    payAmt: { b: 1, h: "right", fmt: "#,##0.00" }, payText: { wrap: 1 },
    terms: { wrap: 1, v: "top" },
    pct: { border: 1, h: "center", v: "top", fmt: "0%" },
  };
  let r = 1;
  sh.cell(r, 1, "QUOTATION", st.title).merge(1, 1, 1, 8, st.title).height(1, 40);

  // Header block
  const pad = n => String(n).padStart(2, "0");
  const refNo = `YW-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const serial = d => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(1899, 11, 30)) / 86400000);
  const valid = new Date(now); valid.setMonth(valid.getMonth() + 1);
  const head = [["To:", c.company, "Reference No:", refNo], ["Attn To:", c.contact, "Prepared by:", c.manager],
                ["E-mail:", c.email, "Valid until:", serial(valid)], ["Date:", serial(now), "ERP Platform:", erpName()]];
  head.forEach(([l1, v1, l2, v2], i) => {
    const row = 3 + i;
    sh.cell(row, 1, l1, st.label).merge(row, 1, row, 2, st.label);
    sh.cell(row, 3, v1, typeof v1 === "number" ? st.date : st.value).merge(row, 3, row, 5, typeof v1 === "number" ? st.date : st.value);
    sh.cell(row, 6, l2, st.label).merge(row, 6, row, 7, st.label);
    sh.cell(row, 8, v2, typeof v2 === "number" ? st.date : st.value);
    sh.height(row, 17);
  });
  r = 8;
  const intro = "Thank you for expressing interest in Yonyou and our products. It is indeed a pleasure to serve you and your organization. I am pleased to quote you as follows:";
  sh.cell(r, 1, intro, { wrap: 1 }).merge(r, 1, r, 8, { wrap: 1 }).height(r, 28);
  r = 10;

  const DESC_CHARS = 62, FULL_CHARS = 115;
  const sectionHead = (title, cols) => {
    sh.cell(r, 1, title, st.section).merge(r, 1, r, 8, st.section).height(r, 22); r++;
    sh.cell(r, 1, "S/N", st.th).cell(r, 2, "Description", st.th).merge(r, 2, r, 5, st.th)
      .cell(r, 6, cols[0], st.th).cell(r, 7, cols[1], st.th).cell(r, 8, "Amount\n(SGD)", st.th).height(r, 28); r++;
  };
  const item = (sn, title, body, qty, qtyStyle, unit, amountOverride) => {
    const text = body ? `${title}\n${body}` : title;
    sh.cell(r, 1, sn, st.sn)
      .cell(r, 2, { rich: [{ t: title, b: 1 }, ...(body ? [{ t: "\n" + body }] : [])] }, st.desc).merge(r, 2, r, 5, st.desc)
      .cell(r, 6, qty, qtyStyle).cell(r, 7, unit, st.money);
    if (amountOverride != null) sh.cell(r, 8, amountOverride, st.tbc);
    else sh.cell(r, 8, (qty || 0) * unit, st.money, `${ref(r, 6)}*${ref(r, 7)}`);
    sh.height(r, wrapHeight(text, DESC_CHARS, 30));
    return r++;
  };
  const note = text => { sh.cell(r, 1, text, st.note).merge(r, 1, r, 8, st.note).height(r, wrapHeight(text, FULL_CHARS, 28)); r++; };

  // Part A
  sectionHead("Part A - Product Cost (Annual Recurring Cost)", ["Qty", "Unit Price\n(SGD)"]);
  const a1 = item("A.1", "YonWork User License Fee",
    ` - Annual subscription fee for ${S.users} named user${S.users === 1 ? "" : "s"}, providing access to the YonWork workflows deployed for ${company}.`,
    S.users, st.qty, CONFIG.licence);
  const aLast = T.care ? item("A.2", "Yonyou Care (per Enterprise AI Box)",
    ` - Optional yearly plan for ${S.boxes} Enterprise AI Box${S.boxes === 1 ? "" : "es"}. Yonyou handles warranty claims and shipping, runs the workflows on Cloud AI at Yonyou's cost while a box is repaired, provides a replacement or loan unit if a box is not repaired within ${TC.careRepairDays} business days, and sets the model and workflows up again.`,
    S.boxes, st.qty, TC.care) : a1;
  sh.cell(r, 1, "Subtotal (Yearly)", st.sub).merge(r, 1, r, 7, st.sub);
  const rowA = r; sh.cell(r, 8, T.partA, st.subMoney, `SUM(H${a1}:H${aLast})`).height(r, 19); r += 2;

  // Part B
  const cloud = S.aiMode === "cloud";
  sectionHead(cloud ? "Part B - Cloud AI Usage (Pay As You Go)" : "Part B - Hardware Cost (One-Time Cost)", ["Qty", "Unit Price\n(SGD)"]);
  const b1 = cloud
    ? item("B.1", "Cloud AI Units (AU): Starting Top-Up", `Pay-as-you-go credits for the cloud AI model that runs the YonWork workflows. One pack = ${CONFIG.auPerPack.toLocaleString("en-SG")} AU.\n - Starting top-up: ${(S.packs * CONFIG.auPerPack).toLocaleString("en-SG")} AU (${S.packs} pack${S.packs === 1 ? "" : "s"})\n - Top up anytime at SGD ${CONFIG.auPack} per ${CONFIG.auPerPack.toLocaleString("en-SG")} AU`,
        S.packs, st.qty, CONFIG.auPack)
    : item("B.1", "Enterprise AI Box", `On-premise AI server running a local large language model, so that business data sent to the model is processed on ${companys} premises instead of a public cloud model.\n - Hardware: NVIDIA GB10 (Grace Blackwell), 128 GB unified memory, NVMe storage\n - Model: Qwen3.8-27B (standard local model for YonWork)`,
        S.boxes, st.qty, CONFIG.box);
  sh.cell(r, 1, cloud ? "Subtotal (Starting Top-Up)" : "Subtotal (One-Time Cost)", st.sub).merge(r, 1, r, 7, st.sub);
  const rowB = r; sh.cell(r, 8, T.hardware, st.subMoney, `SUM(H${b1}:H${b1})`).height(r, 19); r++;
  note(cloud
    ? `Note: Cloud AI is pay as you go. AU are used as the workflows call the cloud AI model, and ${company} can top up at any time at SGD ${CONFIG.auPack} per ${CONFIG.auPerPack.toLocaleString("en-SG")} AU. Only the starting top-up is included in the totals below.`
    : "Note: The Enterprise AI Box replaces the model inference layer only. The YonWork platform itself still requires an internet connection, and workflow orchestration and run logs stay on the YonWork platform.");
  r++;

  // Part C
  sectionHead("Part C - Implementation Services Fee (One-Time Cost)", ["Man-days", "Rate\n(SGD)"]);
  const n = T.chosen.length;
  const groupText = n ? `Workflow Setup: ${n} YonWork workflow${n === 1 ? "" : "s"} (design, build, testing and handover per workflow)` : "Workflow Setup: no workflows selected yet";
  sh.cell(r, 1, groupText, st.group).merge(r, 1, r, 8, st.group).height(r, 18); r++;
  const firstC = r;
  T.chosen.forEach((w, i) => {
    const steps = w.flow.map(s => ` - ${s.s}: ${s.n}`).join("\n");
    const name = `Workflow ${i + 1}: ${w.en}${w.price == null || w.tbc ? " (TBC)" : ""}`;
    if (w.price == null) item(`C.${i + 1}`, name, `${w.sum}\n${steps}`, null, st.md, CONFIG.rate, "TBC");
    else item(`C.${i + 1}`, name, `${w.sum}\n${steps}`, w.price / CONFIG.rate, st.md, CONFIG.rate);
  });
  if (!n) item("C.1", "No workflows selected", "", 0, st.md, CONFIG.rate);
  const lastC = r - 1;
  const mdTotal = T.chosen.reduce((a, w) => a + (w.price || 0) / CONFIG.rate, 0);
  sh.cell(r, 1, "Subtotal (One-Time Cost)", st.sub).merge(r, 1, r, 5, st.sub)
    .cell(r, 6, mdTotal, st.subMd, `SUM(F${firstC}:F${lastC})`).cell(r, 7, null, st.sub);
  const rowC = r; sh.cell(r, 8, T.workflow, st.subMoney, `SUM(H${firstC}:H${lastC})`).height(r, 19); r++;
  let cNote = "Man-days per workflow are estimated from what each workflow reads, decides, writes and delivers, plus specification, testing and handover.";
  if (T.tbc.length) cNote += " Workflows marked (TBC) with a price are indicative: the client decides the deliverables (content, layout, metrics), so the price is confirmed after scoping and may change.";
  if (T.none.length) cNote += " Workflows shown as TBC without a price are not included in the total and will be quoted after scoping.";
  note(cNote);
  r++;

  // Part D - AI agents (required on every ERP)
  sectionHead("Part D - AI Agent Cost (Annual Recurring Cost)", ["Qty", "Unit Price\n(SGD)"]);
  const firstAg = r;
  T.agents.forEach((a, i) => item(`D.${i + 1}`, a.en, " - Yearly fee per agent.", 1, st.qty, a.price));
  if (!T.agents.length) item("D.1", "No agent selected", "", 0, st.qty, 0);
  const lastAg = r - 1;
  sh.cell(r, 1, "Subtotal (Yearly)", st.sub).merge(r, 1, r, 7, st.sub);
  const rowAg = r; sh.cell(r, 8, T.agent, st.subMoney, `SUM(H${firstAg}:H${lastAg})`).height(r, 19); r += 2;

  // Part E - maintenance: 10% of Part C per year
  const mtPart = "E";
  sectionHead(`Part ${mtPart} - Yearly Maintenance Cost (Annual Recurring Cost)`, ["Rate", "Base\n(SGD)"]);
  const mtBody = S.maint
    ? ` - ${Math.round(CONFIG.maintRate * 100)}% of the implementation services fee (Part C) per year, once the workflows are live.`
    : " - Not included: the client has opted out of yearly maintenance.";
  const m1 = r;
  sh.cell(r, 1, `${mtPart}.1`, st.sn)
    .cell(r, 2, { rich: [{ t: "Maintenance & Support", b: 1 }, { t: "\n" + mtBody }] }, st.desc).merge(r, 2, r, 5, st.desc)
    .cell(r, 6, S.maint ? CONFIG.maintRate : 0, st.pct)
    .cell(r, 7, T.workflow, st.money, `H${rowC}`)
    .cell(r, 8, T.maintenance, st.money, `ROUND(F${r}*G${r},2)`)
    .height(r, wrapHeight(`Maintenance & Support\n${mtBody}`, DESC_CHARS, 30)); r++;
  sh.cell(r, 1, "Subtotal (Yearly)", st.sub).merge(r, 1, r, 7, st.sub);
  const rowM = r; sh.cell(r, 8, T.maintenance, st.subMoney, `SUM(H${m1}:H${m1})`).height(r, 19); r += 2;

  // Commercial summary
  sh.cell(r, 1, "Commercial Summary", st.section).merge(r, 1, r, 8, st.section).height(r, 22); r++;
  sh.cell(r, 1, "Description", st.th).merge(r, 1, r, 7, st.th).cell(r, 8, "Amount (SGD)", st.th).height(r, 19); r++;
  const sumLine = (label, value, f, ls = st.line, ms = st.lineMoney) => {
    sh.cell(r, 1, label, ls).merge(r, 1, r, 7, ls).cell(r, 8, value, ms, f).height(r, 19); return r++;
  };
  const sA = sumLine("Part A - Product Cost (Annual Recurring Cost)", T.partA, `H${rowA}`);
  const sB = sumLine(cloud ? "Part B - Cloud AI Usage (Starting Top-Up, Pay As You Go)" : "Part B - Hardware Cost (One-Time Cost)", T.hardware, `H${rowB}`);
  const sC = sumLine("Part C - Implementation Services Fee (One-Time Cost)", T.workflow, `H${rowC}`);
  const sAg = sumLine("Part D - AI Agent Cost (Annual Recurring Cost)", T.agent, `H${rowAg}`);
  const sM = sumLine(`Part ${mtPart} - Yearly Maintenance Cost (Annual Recurring Cost)`, T.maintenance, `H${rowM}`);
  const rec = sumLine("Annual Recurring Cost (A + D + E)", T.recurring, `H${sA}+H${sAg}+H${sM}`, st.key, st.keyMoney);
  const one = sumLine(cloud ? "Upfront Cost (B + C)" : "One-Time Cost (B + C)", T.oneTime, `H${sB}+H${sC}`, st.key, st.keyMoney);
  sumLine("Total First-Year Investment", T.first, `H${rec}+H${one}`, st.grand, st.grandMoney);
  sumLine(`Total ${CONFIG.years}-Year Investment (at current prices)`, T.three, `H${rec}*${CONFIG.years}+H${one}`, st.grand, st.grandMoney);
  r++;

  // Payment terms
  sh.cell(r, 2, "Payment terms", st.label); r++;
  const payFirst = r;
  const pay = (amount, f, text) => {
    sh.cell(r, 3, amount, st.payAmt, f).cell(r, 4, text, st.payText).merge(r, 4, r, 8, st.payText).height(r, wrapHeight(text, 70, 16)); r++;
  };
  pay(T.recurring, `H${rec}`, `——100% of the yearly licence${T.care ? ", Yonyou Care" : ""}, AI agent and maintenance fees (Parts A, D and E) upon contract signing, and in advance for each renewal. The first 12-month term of agents and maintenance starts on go-live.`);
  pay(T.hardware, `H${sB}`, cloud ? "——100% of the starting AI Unit top-up (Part B) upon contract signing. Later top-ups are paid when purchased." : "——100% of the hardware cost (Part B) upon contract signing.");
  pay(T.workflow * 0.5, `H${sC}*50%`, "——50% of the implementation services fee (Part C) upon contract signing.");
  pay(T.workflow * 0.3, `H${sC}*30%`, "——30% of the implementation services fee upon User Acceptance Testing (UAT).");
  pay(T.workflow * 0.2, `H${sC}*20%`, "——20% of the implementation services fee upon go-live.");
  pay(T.first, `SUM(C${payFirst}:C${r - 1})`, "——First year total.");
  r++;

  // Terms: aligned with the published Terms and Conditions (TC, termsData)
  const pageUrl = api.termsUrl;
  const termsRef = pageUrl ? `the YonWork Terms and Conditions, Version ${TC.version} (${pageUrl})` : `the YonWork Terms and Conditions, Version ${TC.version}, issued with this quotation`;
  const pct = Math.round(CONFIG.maintRate * 100);
  const termLines = ["Quotation Terms:",
    "1. The quoted price is in Singapore Dollars (SGD).",
    "2. The quoted price excludes taxes. Singapore GST will be charged where applicable.",
    "3. This quotation is valid for one (1) month from the date of issuance.",
    `4. This quotation is subject to ${termsRef}. "Party A" means the client named above and "Party B" means Yonyou Network Technology (Singapore) Private Limited.`,
    `5. Yearly fees (Parts A, D and ${mtPart}) are invoiced on contract signing. The licence term starts on signing; the first 12-month term of AI agents and maintenance starts on go-live.`,
    `6. Recurring prices are fixed for the first ${TC.priceFixMonths} months, then renew at the list price in force, notified at least ${TC.priceNotice} days before renewal. The ${CONFIG.years}-year total is an estimate at current prices.`,
    "",
    "Maintenance Terms:",
    `1. Maintenance is ${pct}% of the implementation services fee (Part C) per year. It covers fixing delivered workflows that stop working as accepted at UAT, changes needed when a YonSuite, YonBIP or NCC upgrade affects them, and re-testing when the AI model in use is retired or replaced.`,
    "2. It does not cover an AI model requested by Party A, new input sources or formats, new features, or changes to Party A's organisation or processes. These are quoted separately.",
    "",
    cloud ? "Cloud AI Terms:" : "Hardware Terms:",
    ...(cloud ? [
      `1. Cloud AI is pay as you go. AI Units (AU) can be topped up at any time at SGD ${CONFIG.auPack} per ${CONFIG.auPerPack.toLocaleString("en-SG")} AU and are valid for ${TC.auValidMonths} months from each top-up.`,
      "2. Workflows that use Cloud AI pause when the AU balance reaches zero. Unused AU are not refundable.",
    ] : [
      `1. Each Enterprise AI Box is sized for about ${CONFIG.usersPerBox} concurrent users. This is a sizing guide, not a performance guarantee.`,
      `2. The Enterprise AI Box is covered by the maker's warranty for ${TC.boxWarrantyYears} year${TC.boxWarrantyYears === 1 ? "" : "s"} from delivery, and Party B files warranty claims on Party A's behalf. Workflows on the box pause while it is under repair unless Yonyou Care is purchased.`,
      "3. Ownership passes to Party A on full payment; risk passes on delivery.",
      "4. The hardware and model named above may be replaced by an equivalent.",
    ]),
    "",
    "Implementation Terms:",
    "1. The man-day cost stated above is an estimate, based on our rapid implementation methodology. Any additional man-days required beyond the estimated scope will incur separate charges and/or require a supplementary contract.",
    "2. If the contract is terminated due to reasons attributable to Party A, Party A agrees to compensate Party B for the service fees corresponding to the number of confirmed man-days delivered.",
    "3. If Party B is unable to fulfill the agreed requirements due to its own fault, both parties shall engage in good-faith discussions to mutually determine an appropriate refund or adjustment to the charges. The total refund shall not exceed 25% of the implementation services fee (Part C) paid by Party A.",
    "4. Any additional development or customizations required beyond the agreed scope will be evaluated after the requirements are confirmed. A separate assessment and quotation will be provided upon confirmation of the final requirements.",
    "5. Party A shall cooperate timely with required testing, data preparation, user testing, and acceptance activities. Delay caused by Party A shall not be deemed as delay by Party B.",
    `6. UAT is accepted on Party A's sign-off, or ${TC.acceptDays} business days after UAT handover if no critical defect is reported, or on first production use, whichever comes first.`,
    `7. Party B fixes defects reported within ${TC.warrantyDays} days after go-live at no charge.`,
    "8. AI output is prepared for Party A's review and approval before it is posted, sent or paid, except for automatic actions agreed in the workflow specification."];
  termLines.forEach(line => {
    if (!line) { r++; return; }
    const head = line.endsWith(":"), style = head ? st.label : st.terms;
    sh.cell(r, 1, line, style).merge(r, 1, r, 8, style).height(r, head ? 17 : wrapHeight(line, FULL_CHARS, 15)); r++;
  });
  r++;

  // Signatures
  sh.cell(r, 1, "Confirmed and Accepted by:", st.label).cell(r, 5, "Confirmed and Accepted by:", st.label); r += 5;
  sh.cell(r, 1, "____________________________").cell(r, 5, "____________________________"); r++;
  sh.cell(r, 1, "Authorized Signature").cell(r, 5, "YONYOU NETWORK TECHNOLOGY (SINGAPORE) PRIVATE LIMITED").merge(r, 5, r, 8); r++;
  sh.cell(r, 1, "(Company Stamp)").cell(r, 5, "(Company Stamp)"); r++;
  sh.cell(r, 1, "(Date)").cell(r, 5, "(Date)");

  const sheetXml = sh.xml([6, 22, 10, 10, 10, 14, 14, 16], r);
  const files = [
    { name: "[Content_Types].xml", text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
    { name: "_rels/.rels", text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: "xl/workbook.xml", text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Quotation" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Area" localSheetId="0">Quotation!$A$1:$H$${r}</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>` },
    { name: "xl/_rels/workbook.xml.rels", text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: "xl/styles.xml", text: styles.xml() },
    { name: "xl/worksheets/sheet1.xml", text: sheetXml },
  ];
  return zipBlob(files);
}

function quotationFileName() {
  const company = S.client.company.trim().replace(/[\\/:*?"<>|]+/g, " ").trim();
  return company ? `Quotation for ${company}.xlsx` : "YonWork Quotation.xlsx";
}

function downloadQuotation() {
  const url = URL.createObjectURL(buildQuotationXlsx());
  const a = document.createElement("a");
  a.href = url; a.download = quotationFileName();
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const clamp = (n, max) => Math.min(Math.max(Number.isFinite(n) ? Math.trunc(n) : 0, 0), max);
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const toast = api.toast;
function goAgent() {
  const s = $("secAgent");
  s.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
  s.classList.remove("nudge"); void s.offsetWidth; s.classList.add("nudge");
}
root.addEventListener("click", e => {
  const el = e.target.closest("[data-toggle],[data-open],[data-filter],[data-step],[data-lang],[data-mode],[data-erp],[data-agent],[data-close],[data-goto],[data-view],[data-goto-id],[data-tref],[data-print]");
  if (!el) return;
  const d = el.dataset;
  if (d.view) { if (viewNow() !== d.view) api.go(d.view); return; }
  if (d.gotoId) { goTo(d.gotoId); return; }
  if (d.tref) { pendingScroll = "t-" + d.tref; api.go("terms"); return; }
  if ("print" in d) { window.print(); return; }
  if (d.toggle) { const id = d.toggle; if (!S.selected.has(id) && locked(id)) return; S.selected.has(id) ? S.selected.delete(id) : S.selected.add(id); }
  else if (d.open) S.open = d.open;
  else if ("close" in d) S.open = null;
  else if (d.filter) S.filter = d.filter;
  else if (d.step) { const k = d.step; S[k] = clamp(S[k] + +d.d, MAX[k]); }
  else if (d.mode) S.aiMode = d.mode;
  else if (d.erp) S.erp = d.erp;
  else if (d.agent) { const id = d.agent; S.agents.has(id) ? S.agents.delete(id) : S.agents.add(id); }
  else if (d.goto) { goAgent(); return; }
  render();
});
let pendingScroll = null;
const goTo = id => { const el = $(id); if (el) el.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" }); };
function spy() {
  const toc = $(viewNow() === "faq" ? "faqToc" : "termsToc"); if (!toc) return;
  const btns = [...toc.querySelectorAll("[data-goto-id]")];
  let cur = btns[0];
  btns.forEach(b => { const s = $(b.dataset.gotoId); if (s && s.getBoundingClientRect().top < 140) cur = b; });
  btns.forEach(b => b.classList.toggle("on", b === cur));
}
window.addEventListener("scroll", () => { if (api.active() && viewNow() !== "estimator") spy(); }, { passive: true });
api.onShow = () => {
  if (S.open) S.open = null;
  render();
  if (pendingScroll) { const id = pendingScroll; pendingScroll = null; requestAnimationFrame(() => { const el = $(id); if (el) el.scrollIntoView({ block: "start" }); spy(); }); }
  else window.scrollTo(0, 0);
};
$("faqQ").addEventListener("input", e => { S.faqQ = e.target.value; renderDocs("faq"); spy(); });
$("secAgent").addEventListener("animationend", e => e.currentTarget.classList.remove("nudge"));
$("sheet").addEventListener("click", e => { if (e.target === e.currentTarget) { S.open = null; render(); } });
api.onKey = e => { if (e.key === "Escape" && S.open) { S.open = null; render(); return true; } return false; };
const MAX = { users: CONFIG.maxUsers, boxes: CONFIG.maxBoxes, packs: CONFIG.maxPacks };
["users", "boxes", "packs"].forEach(k => {
  const input = $(k);
  input.addEventListener("focus", () => input.select());
  input.addEventListener("input", () => { S[k] = clamp(parseInt(input.value.replace(/\D/g, "") || "0", 10), MAX[k]); render(); });
  input.addEventListener("blur", () => { input.value = S[k]; });
});
$("maint").addEventListener("change", e => { S.maint = e.target.checked; render(); });
$("care").addEventListener("change", e => { S.care = e.target.checked; render(); });
["company", "contact", "email", "manager"].forEach(k => {
  $(k).value = S.client[k] || "";
  $(k).addEventListener("input", e => { S.client[k] = e.target.value; save(); });
});
$("reset").addEventListener("click", () => {
  if (!confirm(L("Clear the quotation and client details?", "清空报价和客户信息？"))) return;
  Object.assign(S, { users: 0, boxes: 0, packs: 0, aiMode: "local", erp: "ys", maint: true, open: null, filter: "all", client: { company: "", contact: "", email: "", manager: "" } });
  S.selected.clear(); S.agents.clear();
  ["company", "contact", "email", "manager"].forEach(k => $(k).value = "");
  render();
});
$("xlsxBtn").addEventListener("click", () => {
  if (totals().needAgent) { toast(t("exportBlocked")); goAgent(); return; }
  downloadQuotation();
});
api.render = render;
render();
}
