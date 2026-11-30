// Demo (round 2 §F.5): placeholder until the AI Sales Kit playbooks are imported (build step 5).
import { L } from "../../packages/ui/lang";
import type { PackApp } from "../shell/app";
export default function createDemo(): PackApp {
  let root: HTMLElement;
  const render = () => { root.innerHTML = `<div class="wrap page"><div class="eyebrow">${L("Demo", "演示")}</div><h1 class="h-title">${L("Hands-on demo", "上手演示")}</h1></div>`; };
  return { mount(el) { root = el; render(); }, show() { render(); }, lang: () => render() };
}
