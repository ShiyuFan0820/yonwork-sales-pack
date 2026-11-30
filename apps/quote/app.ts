import { L } from "../../packages/ui/lang";
import type { PackApp } from "../shell/app";
export default function createQuote(): PackApp {
  let root: HTMLElement;
  const render = () => { root.innerHTML = `<div class="wrap page"><div class="eyebrow">${L("Quotation", "报价")}</div><h1 class="h-title">…</h1></div>`; };
  return { mount(el) { root = el; render(); }, show() { render(); }, lang: () => render() };
}
