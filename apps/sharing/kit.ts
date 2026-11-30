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
export async function loadPptx() {
  if (!G.PptxGenJS) {
    const src = (await import("./vendor/pptxgenjs/pptxgen.bundle.js?raw")).default;
    G.PptxGenJS = new Function(src + ";return PptxGenJS;")();
  }
  return G.PptxGenJS;
}
