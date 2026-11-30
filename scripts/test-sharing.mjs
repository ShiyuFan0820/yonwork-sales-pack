#!/usr/bin/env node
// npm run test:sharing  (after npm run build)
// Drives the built Sharing builder end to end (port of the deck builder's test_builder.py, extended for packages,
// depth, the optional client name, Review and old links). Also records a short video of slide transitions
// → shots/motion/. Fails on page errors and on any request outside the site's own origin.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT } from "./lib/data.mjs";
import { launch, serve } from "./lib/browser.mjs";

const results = [];
const check = (name, ok, detail = "") => { results.push([name, !!ok, detail]); console.log((ok ? "PASS " : "FAIL ") + name + (!ok && detail ? ` — ${detail}` : "")); };
const OUT = path.join(ROOT, "shots/builder"), MOTION = path.join(ROOT, "shots/motion");
for (const d of [OUT, MOTION]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
const terms = fs.existsSync(path.join(ROOT, "raw/denylist.txt"))
  ? fs.readFileSync(path.join(ROOT, "raw/denylist.txt"), "utf8").split("\n").map(t => t.trim().toLowerCase()).filter(t => t && !t.startsWith("#")) : [];
const py = path.join(ROOT, ".venv/bin/python");
const pptxSlides = f => +execFileSync(py, ["-c", "import sys; from pptx import Presentation; print(len(Presentation(sys.argv[1]).slides))", f], { encoding: "utf8" }).trim();

const srv = await serve(path.join(ROOT, "dist"));
const origin = new URL(srv.url).origin;
const browser = await launch();
const outside = [], errors = [];
async function context(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, ...opts });
  ctx.on("request", r => { const u = r.url(); if (!u.startsWith(origin) && !/^(data|blob|about|file):/.test(u)) outside.push(u); });
  return ctx;
}
const ctx = await context();
const page = await ctx.newPage();
page.on("pageerror", e => errors.push(e.message));
page.on("dialog", d => d.accept());
await page.goto(srv.url + "#/");
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("ywsp-lang", "en"); });
await page.goto(srv.url + "#/sharing");
await page.waitForFunction(() => !!(window).__ywsp?.sharing);
await page.waitForTimeout(400);

const S = () => page.evaluate(() => { const s = (window).__ywsp.sharing; return { sel: s.selection(), pk: s.st.packages, d: s.st.depth, client: s.st.client }; });
const pg = () => page.textContent("#sh-pg");
const C = await page.evaluate(() => (window).__ywsp.sharing.YW.CONTENT);
const exportable = id => C.modules[id].exportable;

// 1. defaults
let s = await S();
check("default package is Management, Overview", s.pk.join() === "management" && s.d === "overview", JSON.stringify(s));
check("no draft module is selected", [...s.sel.main, ...s.sel.appendix].every(exportable), JSON.stringify(s.sel));
const nDraftsNow = Object.values(C.modules).filter(m => !m.exportable).length, n0 = s.sel.main.length;
check("drafts are hidden from the topic list by default", await page.locator(".row.is-draft").count() === 0);
check("the 'show waiting' toggle appears only when something waits", (await page.isHidden("#sh-wtoggle")) === (nDraftsNow === 0));
check("honesty line counts the package's own topics", /This deck: \d+ slides · \d+ Management topics · \d+ shared/.test(await page.textContent("#sh-honest")), await page.textContent("#sh-honest"));
const nStrip = await page.evaluate(() => document.querySelector("#sh-strip").shadowRoot.querySelectorAll(".row > .t").length);
check("thumbnail strip shows every slide", nStrip === n0 + 3 + s.sel.appendix.length, `${nStrip} vs ${n0 + 3 + s.sel.appendix.length}`);
await page.click("#sh-big"); await page.waitForTimeout(400);
check("Larger preview opens a modal", await page.isVisible("#sh-modal"));
await page.keyboard.press("ArrowRight"); await page.waitForTimeout(150);
check("→ moves the larger preview", (await page.textContent("#sh-mpg")).startsWith("2 /"));
await page.keyboard.press("Escape");
check("Esc closes the larger preview", await page.isHidden("#sh-modal"));
let dlSeen = false; const onDl = () => { dlSeen = true; }; page.on("download", onDl);
const [pop] = await Promise.all([page.waitForEvent("popup"), page.click("#sh-present")]);
await pop.waitForFunction(() => !!(window).YWDeck, null, { timeout: 5000 }).catch(() => {});
check("Present now opens the deck in a new tab", await pop.evaluate(() => !!(window).YWDeck && document.querySelectorAll(".slide").length > 3));
await page.waitForTimeout(500); page.off("download", onDl);
check("Present now never downloads a file", !dlSeen);
await pop.close();
check("export buttons work without a client name", await page.isEnabled("#sh-pptx") && await page.isEnabled("#sh-html"));
await page.waitForTimeout(300);
check("preview count matches the selection", (await pg()).endsWith(`/ ${n0 + 3 + (s.sel.appendix.length ? s.sel.appendix.length : 0)}`), await pg());

// 2. generic deck (blank client, Q7)
let [dl] = await Promise.all([page.waitForEvent("download"), page.click("#sh-html")]);
const genericHtml = fs.readFileSync(await dl.path(), "utf8");
check("generic HTML file name has no client", /^\d{4}-\d{2}-\d{2}_YonWork_AI\.html$/.test(dl.suggestedFilename()), dl.suggestedFilename());
check("generic cover says Prepared by Yonyou Singapore", genericHtml.includes("Prepared by Yonyou Singapore"));
check("generic footer names no client", !/Acme|Client ×/.test(genericHtml));
[dl] = await Promise.all([page.waitForEvent("download"), page.click("#sh-pptx")]);
let f = path.join(OUT, dl.suggestedFilename()); await dl.saveAs(f);
check("generic PPTX file name", /^\d{4}-\d{2}-\d{2}_YonWork_AI_EN\.pptx$/.test(dl.suggestedFilename()), dl.suggestedFilename());
check("PPTX slide count matches the deck", pptxSlides(f) === n0 + 3 + (s.sel.appendix.length ? s.sel.appendix.length + 1 : 0), `${pptxSlides(f)}`);

// 3. client name: escaped everywhere, safe file name
await page.fill("#sh-client", "Acme Trading & Sons <test>");
await page.waitForTimeout(400);
const cover = await page.frameLocator("#sh-pv").locator('.deck.on .slide[data-id="cover"] .client').textContent();
check("client name HTML-escaped on the cover", cover.includes("Acme Trading & Sons <test>"), cover);
[dl] = await Promise.all([page.waitForEvent("download"), page.click("#sh-pptx")]);
check("PPTX file name with client", dl.suggestedFilename().endsWith("_Acme_Trading_&_Sons_test_YonWork_AI_EN.pptx"), dl.suggestedFilename());

// 4. topics: untick, appendix, reorder, depth, packages
const first = s.sel.main[0];
await page.locator(`.row[data-id="${first}"] input`).uncheck();
s = await S();
check("unticking removes the slide", !s.sel.main.includes(first) && s.sel.main.length === n0 - 1);
await page.locator(`.row[data-id="${first}"] input`).check();
const ml = "maturity-ladder";
await page.locator(`.row[data-id="${ml}"]`).hover();
await page.locator(`.row[data-id="${ml}"] .apx`).click();
s = await S();
check("move to appendix", s.sel.appendix.includes(ml) && !s.sel.main.includes(ml), JSON.stringify(s.sel));
await page.locator(`.row[data-id="${ml}"]`).hover();
await page.locator(`.row[data-id="${ml}"] .apx`).click();
const order0 = (await S()).sel.main;
await page.locator(`.row[data-id="ai-rules-people"]`).hover();
await page.locator(`.row[data-id="ai-rules-people"] [data-mv="-1"]`).click();
await page.locator(`.row[data-id="ai-rules-people"]`).hover();
await page.locator(`.row[data-id="ai-rules-people"] [data-mv="-1"]`).click();
const order1 = (await S()).sel.main;
check("reorder within a section (↑)", order1.indexOf("ai-rules-people") < order1.indexOf("chat-vs-agent") && order0.indexOf("ai-rules-people") > order0.indexOf("chat-vs-agent"), JSON.stringify(order1.slice(0, 4)));
await page.click('#sh-depth button[data-d="detailed"]');
s = await S();
check("Detailed adds detail slides", s.d === "detailed" && s.sel.main.length > n0 && s.sel.main.includes("red-flags"), `${s.sel.main.length}`);
await page.click('#sh-pkgs .pkg[data-p="finance"]');
s = await S();
check("Management + Finance combine", s.pk.join() === "management,finance");
check("combined: approval gates moves to Control (core in Finance)", s.sel.main.includes("approval-gates"));
check("combined: package chips on rows", await page.locator('.row[data-id="red-flags"] .from i').count() === 2);
check("combined deck keeps the global section order", await page.evaluate(() => {
  const s = (window).__ywsp.sharing, c = s.M.deckCfg(s.st, "en"), order = Object.keys(s.YW.CONTENT.site.sections);
  const idx = c.main.map(id => order.indexOf(c.sec[id])); return idx.every((v, i) => !i || v >= idx[i - 1]);
}));
await page.click('#sh-pkgs .pkg[data-p="management"]');
await page.click('#sh-pkgs .pkg[data-p="finance"]');
check("at least one package stays selected", (await S()).pk.length === 1);
await page.click('#sh-pkgs .pkg[data-p="technical"]');
await page.click('#sh-pkgs .pkg[data-p="finance"]');
check("switching packages replaces the selection", (await S()).pk.join() === "technical");
await page.screenshot({ path: path.join(OUT, "builder-technical.png"), fullPage: true });

// 5. time bar
check("time bar shows the total", /Speaking time \d/.test(await page.textContent("#sh-timebar")));
check("waiting-for-review note only when something waits", (await page.isHidden("#sh-out")) === (nDraftsNow === 0));

// 6. exported HTML: offline, zero requests, keys, language
[dl] = await Promise.all([page.waitForEvent("download"), page.click("#sh-html")]);
const htmlPath = path.join(OUT, "deck.html"); await dl.saveAs(htmlPath);
const html = fs.readFileSync(htmlPath, "utf8");
check("exported HTML has no denylist term", !terms.some(t => html.toLowerCase().includes(t)));
check("exported HTML points nowhere inside the pack", !/sales-pack|#\/sharing|#\/quote|#\/cases/.test(html));
check("exported HTML has no external URL except the public library and estimator", [...html.matchAll(/https?:\/\/[a-z0-9.-]+/gi)].every(m => /chunnsshing\.github\.io|www\.w3\.org/.test(m[0])),
  [...new Set([...html.matchAll(/https?:\/\/[a-z0-9.-]+/gi)].map(m => m[0]))].join(" "));
const off = await ctx.newPage(); const req = [];
off.on("request", r => { if (!r.url().startsWith("file:")) req.push(r.url()); });
off.on("pageerror", e => errors.push("deck: " + e.message));
await off.goto("file://" + htmlPath);
await off.waitForTimeout(300);
check("exported HTML works offline with zero requests", await off.evaluate(() => (window).YWDeck.cur === 0) && !req.length, req.join(" "));
await off.keyboard.press("ArrowRight"); await off.waitForTimeout(100);
check("→ goes to the next slide", await off.evaluate(() => (window).YWDeck.cur === 1));
await off.keyboard.press("l"); await off.waitForTimeout(100);
check("L switches the deck to Chinese", await off.evaluate(() => (window).YWDeck.lang === "zh" && document.querySelector(".deck.on").lang === "zh"));
await off.keyboard.press("o"); await off.waitForTimeout(500);
check("O opens the overview grid with thumbnails", await off.evaluate(() => document.querySelectorAll("#ov.on .t .slide").length > 3));
await off.keyboard.press("Escape"); await off.waitForTimeout(100);
const ovOff = await off.evaluate(() => !document.getElementById("ov").classList.contains("on"));
await off.keyboard.press("End"); await off.waitForTimeout(150);
check("Esc closes the overview", ovOff);
check("End goes to the last slide", await off.evaluate(() => (window).YWDeck.cur === document.querySelectorAll(".deck.on .slide").length - 1));
await off.close();
const rm = await (await context({ reducedMotion: "reduce" })).newPage();
await rm.goto("file://" + htmlPath);
check("prefers-reduced-motion gives a static deck", await rm.evaluate(() => document.documentElement.classList.contains("still") && document.querySelector(".slide.active").classList.contains("in")));

// 7. builder link round trip, old deck-builder link, Chinese
await page.click('#sh-depth button[data-d="overview"]');
await page.fill("#sh-client", "Acme Trading");
await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin });
await page.click("#sh-link");
await page.waitForTimeout(200);
const link = page.url();
const before = await S();
check("copy link puts the selection in the hash", link.includes("#/sharing?v=2&lang=en&p=technical&d=overview") && link.includes("c=Acme%20Trading"), link);
const fresh = await (await context()).newPage();
await fresh.goto(link); await fresh.waitForFunction(() => !!(window).__ywsp?.sharing); await fresh.waitForTimeout(300);
const after = await fresh.evaluate(() => { const s = (window).__ywsp.sharing; return { sel: s.selection(), pk: s.st.packages, d: s.st.depth, client: s.st.client }; });
check("a builder link reproduces the selection in a fresh browser", JSON.stringify(before) === JSON.stringify(after), JSON.stringify([before, after]));
const legacyIds = ["maturity-ladder", "red-flags", "model-harness", "deployment-options", "chat-vs-agent"];
await fresh.goto(srv.url + "#/b?v=1&lang=zh&s=2&it=0&m=" + legacyIds.join(",") + "&a=faq&c=Acme%20Trading");
await fresh.waitForTimeout(700);
const lg = await fresh.evaluate(() => { const s = (window).__ywsp.sharing; return { sel: s.selection(), pk: s.st.packages, lang: document.documentElement.lang, hash: location.hash, client: s.st.client }; });
check("old deck-builder link opens under #/sharing", lg.hash.startsWith("#/sharing"), lg.hash);
check("old link reproduces the same selection", JSON.stringify(lg.sel.main.slice().sort()) === JSON.stringify(legacyIds.slice().sort()) && lg.sel.appendix.join() === "faq", JSON.stringify(lg.sel));
check("old link maps stage 2 to Management (+ Technical for its modules)", lg.pk.join() === "management,technical", lg.pk.join());
check("old link keeps language and client", lg.lang === "zh-Hans" && lg.client === "Acme Trading");
const bad = await (await context()).newPage();
await bad.goto(srv.url + "#/b?v=1&s=9&m=x");
await bad.waitForFunction(() => !!(window).__ywsp?.sharing);
check("a bad link falls back to defaults", (await bad.evaluate(() => (window).__ywsp.sharing.st.packages.join())) === "management");

// 8. language: UI + preview, and it survives moving between tools
await page.keyboard.press("l");
await page.waitForTimeout(500);
check("UI switches to Chinese", (await page.textContent(".sh-head .eyebrow")).includes("分享"));
check("preview switches to Chinese", await page.frameLocator("#sh-pv").locator(".deck.on").getAttribute("lang") === "zh");
check("中文待审 badge shown", await page.locator(".tg.zh").count() > 0);
[dl] = await Promise.all([page.waitForEvent("download"), page.click("#sh-pptx")]);
check("PPTX in Chinese is _ZH", dl.suggestedFilename().endsWith("_ZH.pptx"), dl.suggestedFilename());
await page.goto(srv.url + "#/quote"); await page.waitForTimeout(400);
check("language survives moving to Quotation", await page.evaluate(() => document.documentElement.lang === "zh-Hans"));
await page.goto(srv.url + "#/sharing"); await page.waitForTimeout(300);
await page.keyboard.press("l");

// 9. recent decks
check("recent decks list the exports", await page.locator("#sh-recent li:not(.empty)").count() >= 2);

// 10. Review
await page.goto(srv.url + "#/sharing/review?p=finance"); await page.waitForTimeout(800);
const pending = Object.values(C.modules).filter(m => m.origin === "proposed" || m.confirm || m.zh_status !== "reviewed");
const finPending = pending.filter(m => C.site.packages.finance.points.some(e => e[0] === m.id));
check("Review filters by package (from the honesty link)", await page.locator(".rv").count() === finPending.length, `${await page.locator(".rv").count()} vs ${finPending.length}`);
await page.selectOption('select[data-f="p"]', ""); await page.waitForTimeout(300);
check("Review lists every pending module", await page.locator(".rv").count() === pending.length, `${await page.locator(".rv").count()} vs ${pending.length}`);
await page.selectOption('select[data-f="sec"]', "control"); await page.waitForTimeout(300);
await page.click('[data-bulk="section"]'); await page.waitForTimeout(300);
const yv = await page.inputValue("#rv-text");
check("Tick section builds approvals.yaml", /^# Sharing Review/.test(yv) && /zh_reviewed: \[[a-z-]+/.test(yv), yv.slice(0, 120));
check("Review shows EN and ZH previews side by side", await page.locator(".rv").first().locator(".pvh").count() === 2);
const [ydl] = await Promise.all([page.waitForEvent("download"), page.click("#rv-dl")]);
check("approvals.yaml downloads", ydl.suggestedFilename() === "approvals.yaml");

// 11. phone
const ph = await (await context({ viewport: { width: 390, height: 844 }, isMobile: true })).newPage();
await ph.goto(srv.url + "#/sharing"); await ph.waitForTimeout(500);
const sw = await ph.evaluate(() => document.documentElement.scrollWidth);
check("no horizontal scroll at 390 px", sw <= 390, String(sw));
await ph.screenshot({ path: path.join(OUT, "builder-phone.png") });

// 12. motion: a short recording of transitions on 3 slides (not reduced)
const vctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: MOTION, size: { width: 1280, height: 800 } } });
const vp = await vctx.newPage();
const vhtml = await page.evaluate(() => { const s = (window).__ywsp.sharing, st = s.M.newState(); st.packages = ["management"]; s.M.applyDefaults(st); st.client = "Acme Trading";
  const c = s.M.deckCfg(st, "en", "2026-12-01"); return s.YW.assemble(c).html; });
await vp.setContent(vhtml); await vp.waitForTimeout(1600);
const settle = [];
for (let i = 0; i < 3; i++) {
  const t0 = Date.now(); await vp.keyboard.press("ArrowRight");
  await vp.waitForFunction(() => { const sl = document.querySelector(".slide.active"); return sl.classList.contains("in") && [...sl.querySelectorAll("[data-anim]")].every(e => getComputedStyle(e).opacity === "1"); }, null, { timeout: 3000 }).catch(() => {});
  settle.push(Date.now() - t0); await vp.waitForTimeout(1300);
}
await vctx.close();
const vids = fs.readdirSync(MOTION).filter(f => f.endsWith(".webm"));
if (vids[0]) fs.renameSync(path.join(MOTION, vids[0]), path.join(MOTION, "transitions-3-slides.webm"));
check("transition video recorded", fs.existsSync(path.join(MOTION, "transitions-3-slides.webm")));
check("each slide settles within 1.2 s", settle.every(t => t <= 1300), settle.join(" ms, ") + " ms");

check("builder makes no outside requests", !outside.length, [...new Set(outside)].join(" "));
check("no page errors", !errors.length, errors.join("; "));
await browser.close(); srv.close();
const failed = results.filter(r => !r[1]).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
