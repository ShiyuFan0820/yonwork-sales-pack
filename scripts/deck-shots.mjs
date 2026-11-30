#!/usr/bin/env node
// npm run shots:deck [-- modules|decks] [filter]   (after npm run build)
// modules: every module (drafts included), EN and ZH, one slide each at its final state → shots/deck/modules/
// decks:   every package (and Management + Finance) × Overview/Detailed × EN/ZH × with/without a client name,
//          every slide at its final state → shots/deck/<deck>/NN.png, plus a contact sheet per deck.
// Fails on any slide whose content leaves the 1280×800 content area, and on any network request from a deck.
// Decks are assembled by the same code as the builder (window.__ywsp in the built site).
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/data.mjs";
import { launch, serve } from "./lib/browser.mjs";

const mode = process.argv[2] || "modules", filter = process.argv[3] || "";
const OUT = path.join(ROOT, "shots/deck");
const LONG = "新加坡亚太精密制造私人有限公司 (Asia-Pacific) Pte. Ltd.";
fs.mkdirSync(OUT, { recursive: true });

const srv = await serve(path.join(ROOT, "dist"));
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const app = await ctx.newPage();
await app.goto(srv.url + "#/sharing");
await app.waitForFunction(() => !!(window).__ywsp?.sharing);

const deckCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
const deck = await deckCtx.newPage();
const problems = [], fills = [];
deck.on("request", r => { if (!/^(data|blob|about):/.test(r.url())) problems.push(`deck made a network request: ${r.url()}`); });
deck.on("pageerror", e => problems.push(`deck error: ${e.message}`));

/** content that leaves the slide's content area (decorations and the footer excluded) */
const overflowJs = i => {
  const sl = document.querySelectorAll(".deck.on .slide")[i], R = sl.getBoundingClientRect(), out = [];
  for (const e of sl.querySelectorAll("*")) {
    if (e.closest(".foot,.art,svg.links,svg.br,svg.wire,.line")) continue;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(e).visibility === "hidden") continue;
    const bad = r.bottom > R.top + 742 || r.top < R.top + 10 || r.right > R.right - 78 || r.left < R.left + 78;
    if (bad) { out.push(`${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} [${Math.round(r.left - R.left)},${Math.round(r.top - R.top)} → ${Math.round(r.right - R.left)},${Math.round(r.bottom - R.top)}] "${(e.textContent || "").trim().slice(0, 40)}"`); break; }
    if (e.scrollWidth > e.clientWidth + 2 && /^(P|H\d|SPAN|DIV|TD|LI)$/.test(e.tagName) && getComputedStyle(e).overflow !== "visible") { out.push(`clipped text in ${e.tagName.toLowerCase()} "${(e.textContent || "").trim().slice(0, 40)}"`); break; }
  }
  // §I: share of the stage height the content uses (eyebrow top → lowest content), and whether it carries a visual
  let top = 1e9, bottom = 0;
  for (const e of sl.querySelectorAll(":scope > *:not(.foot), :scope > * *")) {
    if (e.closest(".foot,.art")) continue;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    top = Math.min(top, r.top - R.top); bottom = Math.max(bottom, r.bottom - R.top);
  }
  const share = (bottom - top) / 800;
  const visual = !!sl.querySelector("svg:not(.art):not(.art *), .icn, img:not(.foot img), .bar, .medal, .mk, .tk, .tick, .dia, .dot");
  return { out, share, visual };
};

async function shoot(html, n, dir, name) {
  await deck.setContent(html, { waitUntil: "load" });
  await deck.evaluate(() => document.fonts.ready);
  const files = [];
  for (let i = 0; i < n; i++) {
    await deck.evaluate(k => (window).YWDeck.go(k), i);
    await deck.waitForTimeout(60);
    const { out: o, share, visual } = await deck.evaluate(overflowJs, i);
    if (o.length) problems.push(`${name} slide ${i + 1}: ${o[0]}`);
    const id = await deck.evaluate(k => document.querySelectorAll(".deck.on .slide")[k].dataset.id, i);
    fills.push([name, i + 1, id, share]);
    if (share < 0.7 && !["cover", "thank-you"].includes(id)) problems.push(`${name} slide ${i + 1} (${id}): content uses ${Math.round(share * 100)}% of the stage height (under 70%)`);
    if (!visual) problems.push(`${name} slide ${i + 1} (${id}): no visual (icon, diagram or chart shape)`);
    const f = path.join(dir, `${String(i + 1).padStart(2, "0")}.png`);
    await deck.screenshot({ path: f });
    files.push(f);
  }
  return files;
}

async function sheet(files, dest, cols = 4) {
  const imgs = files.map(f => `<img src="data:image/png;base64,${fs.readFileSync(f).toString("base64")}">`).join("");
  const p = await ctx.newPage();
  await p.setViewportSize({ width: cols * 330 + 20, height: 400 });
  await p.setContent(`<style>body{margin:0;padding:10px;background:#E5E5E5;display:grid;grid-template-columns:repeat(${cols},320px);gap:10px}img{width:320px;display:block;border:1px solid #ccc}</style>${imgs}`);
  await p.screenshot({ path: dest, fullPage: true });
  await p.close();
}

let count = 0;
if (mode === "modules") {
  const ids = await app.evaluate(() => (window).__ywsp.sharing.YW.CONTENT.order);
  for (const lang of ["en", "zh"]) {
    const dir = path.join(OUT, "modules", lang); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const sel = ids.filter(id => id.includes(filter));
    const html = await app.evaluate(([ids, lang]) => {
      const { YW } = (window).__ywsp.sharing, P = Object.values(YW.CONTENT.site.packages)[0];
      const main = ids.filter(id => !["cover", "agenda", "thank-you"].includes(id));
      return YW.assemble({ lang, main, appendix: [], client: "Acme Trading", title: P.title, subtitle: P.subtitle, still: true, date: "2026-12-01" }).html;
    }, [sel, lang]);
    const order = ["cover", "agenda", ...sel.filter(id => !["cover", "agenda", "thank-you"].includes(id)), "thank-you"];
    const files = await shoot(html, order.length, dir, `modules/${lang}`);
    files.forEach((f, i) => fs.renameSync(f, path.join(dir, `${String(i + 1).padStart(2, "0")}-${order[i]}.png`)));
    count += files.length;
    const renamed = order.map((id, i) => path.join(dir, `${String(i + 1).padStart(2, "0")}-${id}.png`));
    for (let k = 0; k < renamed.length; k += 16) await sheet(renamed.slice(k, k + 16), path.join(OUT, `modules-${lang}-${k / 16 + 1}.png`));
  }
} else {
  const combos = [["management"], ["technical"], ["finance"], ["management", "finance"]];
  for (const pk of combos) for (const depth of ["overview", "detailed"]) for (const lang of ["en", "zh"]) for (const client of ["Acme Trading", "", LONG]) {
    if (client === LONG && (depth === "detailed" || pk.length > 1)) continue;   // the long name only needs to fit cover and footer once per package
    const name = `${pk.join("+")}.${depth}.${lang}.${client ? (client === LONG ? "long" : "client") : "generic"}`;
    if (!name.includes(filter)) continue;
    const r = await app.evaluate(([pk, depth, lang, client]) => {
      const { M, YW } = (window).__ywsp.sharing, st = M.newState();
      st.packages = pk; st.depth = depth; M.applyDefaults(st); st.client = client;
      const c = Object.assign(M.deckCfg(st, lang, "2026-12-01"), { still: true }), a = YW.assemble(c);
      return { html: a.html, n: a.plan.all.length, ids: a.plan.all };
    }, [pk, depth, lang, client]);
    const dir = path.join(OUT, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const files = await shoot(r.html, r.n, dir, name);
    await sheet(files, path.join(OUT, `${name}.png`), 5);
    count += files.length;
  }
}
await browser.close(); srv.close();
fs.writeFileSync(path.join(OUT, `fill-${mode}.tsv`), "deck\tslide\tid\tshare\n" + fills.map(f => `${f[0]}\t${f[1]}\t${f[2]}\t${f[3].toFixed(2)}`).join("\n"));
const avg = fills.length ? fills.reduce((a, f) => a + f[3], 0) / fills.length : 0;
console.log(`stage fill: average ${Math.round(avg * 100)}%, lowest ${fills.length ? Math.round(Math.min(...fills.filter(f => !["cover", "thank-you"].includes(f[2])).map(f => f[3])) * 100) : 0}% (shots/deck/fill-${mode}.tsv)`);
for (const p of problems) console.log("PROBLEM " + p);
console.log(`${count} slides → shots/deck/ · ${problems.length} problem(s)`);
process.exit(problems.length ? 1 : 0);
