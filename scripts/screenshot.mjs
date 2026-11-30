#!/usr/bin/env node
// npm run shots [-- <filter>]  → shots/*.png from dist/ (run `npm run build` first).
// Every page: EN and ZH, desktop 1440×900 and phone 375×812, at final animation state.
// Fails on horizontal page overflow and on any request outside the site's own origin
// (Play Demo links to the library's public site are links, not requests, so they never load here).
import fs from "node:fs";
import path from "node:path";
import { ROOT, collect } from "./lib/data.mjs";
import { launch, serve } from "./lib/browser.mjs";

const filter = process.argv[2] || "";
const OUT = path.join(ROOT, "shots");
fs.mkdirSync(OUT, { recursive: true });
const { data } = collect();

const pages = [
  ["home", "#/"],
  ["quote", "#/quote"],
  ["quote-faq", "#/quote/faq"],
  ["quote-terms", "#/quote/terms"],
  ["sharing", "#/sharing"],
  ["sharing-review", "#/sharing/review"],
  ["cases", "#/cases"],
  ["demo", "#/demo"],
  ["demo-login", "#/demo/login"],
  ["demo-tour", "#/demo/tour"],
  ...(data.playbooks || []).map(id => [`demo-${id}`, `#/demo/${id}`]),
  ...data.site.domains.filter(d => data.cases.some(c => c.domain === d.id)).map(d => [`cases-area-${d.id}`, `#/cases?area=${d.id}`]),
  ...data.cases.map(c => [`case-${c.id}`, `#/cases/${c.id}`]),
].filter(([n]) => n.includes(filter));

const sizes = [["desk", { width: 1440, height: 900 }], ["small", { width: 1024, height: 768 }], ["phone", { width: 375, height: 812 }]];
const srv = await serve(path.join(ROOT, "dist"));
const origin = new URL(srv.url).origin;
const browser = await launch();
const problems = [];
let n = 0;
for (const [sname, viewport] of sizes) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: sname === "phone" ? 2 : 1, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  page.on("request", r => { if (!r.url().startsWith(origin) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) problems.push(`request outside the site: ${r.url()}`); });
  page.on("pageerror", e => problems.push(`page error: ${e.message}`));
  for (const lang of ["en", "zh"]) {
    await page.goto(srv.url + "#/");
    await page.evaluate(l => localStorage.setItem("ywsp-lang", l), lang);
    for (const [name, hash] of pages) {
      // Only the case pages at desktop size in both languages; phone shots for the main views.
      if (sname !== "desk" && name.startsWith("case-") && name !== `case-${data.cases[0].id}`) continue;
      await page.goto(srv.url + hash);
      await page.reload();
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 1) problems.push(`${name} ${lang} ${sname}: page scrolls sideways by ${over}px`);
      // §I: no UI text below 12px (slides inside previews and thumbnails are scaled pictures, not UI text)
      const tiny = await page.evaluate(() => {
        const out = [];
        const walk = n => {
          for (const e of n.querySelectorAll("*")) {
            if (e.closest("iframe,svg,.vis,.pv-frame,.thumb,.strip,.pvh,#sh-strip")) continue;
            const own = [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
            if (!own) continue;
            const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
            const fs = parseFloat(getComputedStyle(e).fontSize);
            if (fs < 11.95) out.push(`${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} ${fs}px "${e.textContent.trim().slice(0, 24)}"`);
          }
        };
        walk(document.body);
        return [...new Set(out)].slice(0, 5);
      });
      for (const t of tiny) problems.push(`${name} ${sname}: text below 12px: ${t}`);
      await page.screenshot({ path: path.join(OUT, `${name}.${lang}.${sname}.png`), fullPage: true });
      n++;
    }
  }
  await ctx.close();
}
await browser.close();
srv.close();
console.log(`${n} screenshots in shots/`);
for (const p of [...new Set(problems)]) console.log("FAIL  " + p);
if (problems.length) process.exit(1);
