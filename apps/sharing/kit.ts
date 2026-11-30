// The deck kit: framework-free layout renderers (layouts/*.js, HTML + PPTX from one data shape), the deck assembler
// and the PPTX builder, all on the global YW object as in the deck builder. Vendored encoders load from this site only.
import CONTENT from "virtual:sharing";
import ASSETS from "virtual:deck-assets";
import qrSrc from "./vendor/qrcode-generator/qrcode.js?raw";
import "./layouts/_lib.js";
import "./layouts";
import "./app/assemble.js";
import "./app/pptx.js";

const G = globalThis as any;
if (!G.qrcode) G.qrcode = new Function(qrSrc + ";return qrcode;")();
export const YW = G.YW;
YW.CONTENT = CONTENT;
YW.ASSETS = { css: ASSETS.css, js: ASSETS.js, logo: ASSETS.logo };
YW.TOKENS = ASSETS.tokens;

/** PptxGenJS (vendored, MIT) is ~450 KB: load it the first time someone exports a PowerPoint. */
/** Rasterise every deck icon to a PNG (same SVG as the HTML deck) for the PowerPoint renderer. */
async function prepareIcons() {
  if (Object.keys(YW.iconPng).length) return;
  const jobs: [string, string][] = Object.keys(YW.ICONS).flatMap(name => [[name, YW.iconSvg(name, { size: 192, sw: 1.6 })], [name + "@w", YW.iconSvg(name, { size: 192, sw: 1.6, grey: "#FFFFFF", red: "#FF8A90" })]] as [string, string][]);
  await Promise.all(jobs.map(([key, svg]) => new Promise<void>(res => {
    const img = new Image(), c = document.createElement("canvas"); c.width = c.height = 192;
    img.onload = () => { const x = c.getContext("2d")!; x.drawImage(img, 0, 0, 192, 192); YW.iconPng[key] = c.toDataURL("image/png"); res(); };
    img.onerror = () => res();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  })));
}

export async function loadPptx() {
  await prepareIcons();
  if (!G.PptxGenJS) {
    const src = (await import("./vendor/pptxgenjs/pptxgen.bundle.js?raw")).default;
    G.PptxGenJS = new Function(src + ";return PptxGenJS;")();
  }
  return G.PptxGenJS;
}
