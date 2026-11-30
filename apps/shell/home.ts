// Home: four cards that fill the first screen, nothing else (round 2 §F.1). Keys 1–4 open the tools.
import DATA from "virtual:pack";
import { tr, getLang } from "../../packages/ui/lang";
import { esc } from "../../packages/ui/util";
import type { PackApp } from "./app";
import { go } from "./router";
import "./home.css";

// Drawings in the library's card-picture style: 240×135 frame, greyscale, one red point, no words or numbers.
const ART: Record<string, string> = {
  // A quote sheet with its total row in red, next to a spreadsheet.
  quote: '<rect class="o" x="58" y="22" width="78" height="92" rx="3"/><path class="l" d="M70 40h54M70 53h54M70 66h40"/><path class="l" d="M70 82h54"/><rect class="r" x="96" y="92" width="28" height="10" rx="2"/>'
    + '<rect class="g" x="150" y="36" width="46" height="56" rx="3"/><path class="w" d="M150 54h46M150 73h46M165 36v56M181 36v56"/>',
  // A slide on a screen, one bar in red, with the deck's other slides beside it.
  sharing: '<rect class="o" x="40" y="24" width="118" height="72" rx="3"/><rect class="g" x="58" y="64" width="14" height="20" rx="2"/><rect class="g" x="80" y="54" width="14" height="30" rx="2"/><rect class="r" x="102" y="40" width="14" height="44" rx="2"/><path class="l" d="M56 86h86"/>'
    + '<path class="l" d="M99 96v12M84 110h30"/><rect class="g" x="170" y="26" width="34" height="21" rx="2"/><rect class="g" x="170" y="53" width="34" height="21" rx="2"/><rect class="g" x="170" y="80" width="34" height="21" rx="2"/>',
  // A grid of use-case cards; one has the red play button.
  cases: [[44, 24], [124, 24], [44, 74], [124, 74]].map(([x, y]) => `<rect class="g" x="${x}" y="${y}" width="72" height="40" rx="3"/><path class="w" d="M${x + 8} ${y + 30}h34"/>`).join("")
    + '<circle class="r" cx="182" cy="96" r="11"/><path d="M178.5 90.5l9 5.5-9 5.5z" fill="#fff"/>',
  // A playbook clipboard: steps ticked off, the current one in red, next to a screen with a cursor.
  demo: '<rect class="o" x="44" y="20" width="70" height="96" rx="5"/><rect class="g" x="66" y="14" width="26" height="10" rx="3"/>'
    + '<circle class="g" cx="58" cy="44" r="5"/><path class="l" d="M70 44h34"/><circle class="g" cx="58" cy="64" r="5"/><path class="l" d="M70 64h34"/>'
    + '<circle class="r" cx="58" cy="84" r="5"/><path class="l" d="M70 84h26"/><path class="w" d="M70 100h30"/>'
    + '<rect class="o" x="128" y="34" width="78" height="52" rx="4"/><path class="l" d="M140 50h40M140 62h52M140 74h30"/><path class="l" d="M158 86v10M146 98h24"/>'
    + '<path d="M178 64l12 30 4-11 11-4z" fill="#fff" stroke="#9A9A9A" stroke-width="1.5" stroke-linejoin="round"/>',
};
const art = (k: string) => `<svg viewBox="32 8 180 116" aria-hidden="true">${ART[k]}</svg>`;

export function createHome(): PackApp {
  let root: HTMLElement;
  const render = (animate = true) => {
    const other = getLang() === "zh" ? "en" : "zh";
    root.innerHTML = `<div class="wrap home${animate ? "" : " still"}">
      <div class="home-label">${esc(tr(DATA.pack.label))}</div>
      <div class="home-grid">${DATA.pack.tools.map((t, i) => `
        <a class="home-card" href="#/${t.id}" style="animation-delay:${i * 80}ms">
          <div class="vis">${art(t.id)}</div>
          <div class="home-body">
            <div class="home-t"><h2>${esc(tr(t.name))}</h2><span class="alt">${esc(t.name[other])}</span><kbd>${esc(t.key)}</kbd></div>
            <p>${esc(tr(t.line))}</p>
          </div>
        </a>`).join("")}</div>
    </div>`;
  };
  return {
    mount(el) { root = el; render(); },
    show() { render(); },
    lang: () => render(false),
    key(e) {
      const t = DATA.pack.tools.find(x => x.key === e.key);
      if (t) { go("#/" + t.id); return true; }
      return false;
    },
  };
}
