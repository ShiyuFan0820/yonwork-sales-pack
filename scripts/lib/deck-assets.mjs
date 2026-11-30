// What every exported HTML deck carries inline: the token CSS, the self-hosted fonts (base64), deck.css,
// the compiled runtime (deck.ts + motion.ts + scenes.ts as one IIFE) and the logo. No network requests.
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import { tokensCss } from "./data.mjs";

const FONTS = [["Rubik", 400, "rubik-latin-400-normal"], ["Rubik", 500, "rubik-latin-500-normal"],
  ["Manrope", 700, "manrope-latin-700-normal"], ["Manrope", 800, "manrope-latin-800-normal"]];

export async function deckAssets(root, tokens) {
  const app = path.join(root, "apps/sharing");
  const fontDir = path.join(root, "packages/tokens/fonts");
  const faces = FONTS.map(([fam, w, f]) => `@font-face{font-family:${fam};font-style:normal;font-weight:${w};font-display:block;` +
    `src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, f + ".woff2")).toString("base64")}) format("woff2")}`).join("");
  const css = tokensCss(tokens) + faces + fs.readFileSync(path.join(app, "runtime/deck.css"), "utf8");
  const out = await build({ entryPoints: [path.join(app, "runtime/deck.ts")], bundle: true, format: "iife", minify: true, write: false,
    target: "es2019", legalComments: "none", logLevel: "silent" });
  const js = out.outputFiles[0].text;
  const logo = "data:image/png;base64," + fs.readFileSync(path.join(app, "assets/logo.png")).toString("base64");
  const watch = ["runtime/deck.css", "runtime/deck.ts", "runtime/motion.ts", "runtime/scenes.ts"].map(f => path.join(app, f));
  return { css, js, logo, watch };
}
