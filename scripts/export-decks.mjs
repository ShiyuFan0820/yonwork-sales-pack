#!/usr/bin/env node
// Export decks with the builder's own code (the built site, window.__ywsp) → shots/decks/ + manifest.json.
//   node scripts/export-decks.mjs            every package (and Management + Finance) × Overview/Detailed × EN/ZH, PPTX + HTML
//   node scripts/export-decks.mjs --all      plus one "all modules" PPTX per language, drafts included (layout check only;
//                                            the builder never exports drafts)
// Used by scripts/check_pptx.py and scripts/test-sharing.mjs.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/data.mjs";
import { launch, serve } from "./lib/browser.mjs";

const OUT = path.join(ROOT, "shots/decks");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const all = process.argv.includes("--all");
const client = (process.argv.find(a => a.startsWith("--client=")) || "--client=Acme Trading").slice(9);

const srv = await serve(path.join(ROOT, "dist"));
const browser = await launch();
const page = await browser.newPage();
const errors = [];
page.on("pageerror", e => errors.push(e.message));
await page.goto(srv.url + "#/sharing");
await page.waitForFunction(() => !!(window).__ywsp?.sharing);
await page.evaluate(() => (window).__ywsp.sharing.loadPptx());

const manifest = [];
async function exportOne(name, spec) {
  const r = await page.evaluate(async spec => {
    const { M, YW } = (window).__ywsp.sharing;
    let c;
    if (spec.ids) {
      const P = Object.values(YW.CONTENT.site.packages)[0];
      c = { lang: spec.lang, packages: [], depth: "detailed", main: spec.ids, appendix: [], client: spec.client, title: P.title, subtitle: P.subtitle, date: "2026-12-01" };
    } else {
      const st = M.newState(); st.packages = spec.packages; st.depth = spec.depth; M.applyDefaults(st); st.client = spec.client;
      c = M.deckCfg(st, spec.lang, "2026-12-01");
    }
    const p = YW.buildPptx(c), b64 = await p.pptx.write({ outputType: "base64" }), h = YW.assemble(c);
    return { b64, html: h.html, pptxName: p.filename, htmlName: h.filename, slides: p.plan.all.length + (p.plan.appendix.length ? 1 : 0), ids: p.plan.all, missing: p.missing };
  }, spec);
  const pptx = `${name}.pptx`, html = `${name}.html`;
  fs.writeFileSync(path.join(OUT, pptx), Buffer.from(r.b64, "base64"));
  fs.writeFileSync(path.join(OUT, html), r.html);
  manifest.push({ name, lang: spec.lang, pptx, html, slides: r.slides, ids: r.ids, missing: r.missing, pptxName: r.pptxName, htmlName: r.htmlName, drafts: !!spec.ids });
}

for (const pk of [["management"], ["technical"], ["finance"], ["management", "finance"]])
  for (const depth of ["overview", "detailed"]) for (const lang of ["en", "zh"])
    await exportOne(`${pk.join("+")}.${depth}.${lang}`, { packages: pk, depth, lang, client });
if (all) {
  const ids = await page.evaluate(() => (window).__ywsp.sharing.YW.CONTENT.order.filter(id => !["cover", "agenda", "thank-you"].includes(id)));
  for (const lang of ["en", "zh"]) await exportOne(`all-modules.${lang}`, { ids, lang, client });
}
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 1));
await browser.close(); srv.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`${manifest.length} decks → shots/decks/ (PPTX + HTML)`);
