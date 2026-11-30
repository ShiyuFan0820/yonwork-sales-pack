// Shared top bar: Yonyou logo · YonWork Sales Pack · Quotation / Sharing / Cases · EN / 中文
import DATA from "virtual:pack";
import logo from "../../assets/yonyou-logo.png";
import { getLang, setLang, tr, L } from "./lang";
import { esc } from "./util";

export function renderTopbar(el: HTMLElement, current: string) {
  const lang = getLang();
  el.innerHTML = `<div class="tb-in">
    <a class="tb-brand" href="#/" aria-label="${esc(tr(DATA.pack.name))}"><img src="${logo}" alt="Yonyou"><span class="tb-sep"></span><b>${esc(tr(DATA.pack.name))}</b></a>
    <nav class="tb-nav" aria-label="${L("Tools", "工具")}">${DATA.pack.tools.map(t =>
      `<a href="#/${t.id}" class="${t.id === current ? "on" : ""}"${t.id === current ? ' aria-current="page"' : ""}>${esc(tr(t.name))}</a>`).join("")}</nav>
    <div class="seg tb-lang" role="group" aria-label="Language" title="${L("Press L to switch language", "按 L 切换语言")}">
      <button data-lang="en" class="${lang === "en" ? "on" : ""}" aria-pressed="${lang === "en"}">EN</button><button data-lang="zh" class="${lang === "zh" ? "on" : ""}" aria-pressed="${lang === "zh"}">中文</button>
    </div>
  </div>`;
  el.querySelectorAll<HTMLButtonElement>("[data-lang]").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang as "en" | "zh")));
}
