#!/usr/bin/env node
// node scripts/contact-sheet.mjs <folder of PNGs> <out prefix> [per sheet=16] [cols=4] → <out prefix>-1.png, -2.png, …
import fs from "node:fs";
import path from "node:path";
import { launch } from "./lib/browser.mjs";
const [dir, out, per = "16", cols = "4"] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter(f => f.endsWith(".png")).sort().map(f => path.join(dir, f));
const browser = await launch(), p = await browser.newPage();
for (let k = 0; k < files.length; k += +per) {
  const imgs = files.slice(k, k + +per).map(f => `<figure><img src="data:image/png;base64,${fs.readFileSync(f).toString("base64")}"><figcaption>${path.basename(f)}</figcaption></figure>`).join("");
  await p.setViewportSize({ width: +cols * 330 + 20, height: 400 });
  await p.setContent(`<style>body{margin:0;padding:10px;background:#ddd;display:grid;grid-template-columns:repeat(${cols},320px);gap:10px;font:11px sans-serif}figure{margin:0}img{width:320px;display:block;border:1px solid #bbb;background:#fff}</style>${imgs}`);
  await p.screenshot({ path: `${out}-${k / +per + 1}.png`, fullPage: true });
}
await browser.close();
