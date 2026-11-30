#!/usr/bin/env node
// npm run check:quote  (after npm run build)
// Quotation must match the old estimator to the cent. For each sample configuration it loads the old
// estimator (apps/quote/index.html at the import commit) and the pack's #/quote with the same saved
// state, then compares every on-screen amount and every number/formula in the exported Excel file.
// Text cells may differ only where expected (workflow titles now come from the library; the Terms URL).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ROOT } from "./lib/data.mjs";
import { launch, serve } from "./lib/browser.mjs";

const OLD_REV = process.env.OLD_ESTIMATOR_REV || "c992a8b";   // "Import yonwork-estimator with history"
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ywsp-quote-"));
fs.writeFileSync(path.join(tmp, "index.html"), execFileSync("git", ["show", `${OLD_REV}:apps/quote/index.html`], { cwd: ROOT }));

const client = { company: "Acme Trading", contact: "Test Contact", email: "test@example.com", manager: "Test Manager" };
const CONFIGS = [
  { name: "YonSuite · Local AI + Care · 1 agent", users: 10, boxes: 2, aiMode: "local", packs: 0, erp: "ys", maint: true, care: true,
    agents: ["finance"], selected: ["sales-po-email-to-do", "fin-ecommerce-settlement-recon", "sc-replenishment-forecast"] },
  { name: "YonBIP · Cloud AI · 2 agents · no maintenance · indicative prices", users: 25, boxes: 0, aiMode: "cloud", packs: 3, erp: "yb", maint: false, care: false,
    agents: ["finance", "scm"], selected: ["ana-marketing-intelligence", "sc-agent-team-collaboration", "fin-customer-credit-score", "sales-pdf-to-sales-order"] },
  { name: "NC Cloud · Local AI · estimator-only + mixed workflows", users: 7, boxes: 1, aiMode: "local", packs: 0, erp: "ncc", maint: true, care: false,
    agents: ["scm"], selected: ["fin-month-end-invoice", "ana-month-end-analysis", "fin-invoice-pdf-export", "sc-daily-fulfilment-queue", "ana-management-brief"] },
];
const AMOUNTS = ["aLic", "aHw", "aWf", "aAg", "aMt", "tFirst", "tRec", "tOne", "tThree", "barTotal"];

const py = [path.join(ROOT, ".venv/bin/python"), "python3"].find(p => p === "python3" || fs.existsSync(p));
function cells(xlsx) {
  // [{ref, kind: n|f|s, v}] from sheet1.xml (the estimator writes a stored zip with inline strings).
  const out = execFileSync(py, ["-c", `
import sys, zipfile, json
import xml.etree.ElementTree as ET
ns = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
root = ET.fromstring(zipfile.ZipFile(sys.argv[1]).read("xl/worksheets/sheet1.xml"))
res = []
for c in root.iter("{%s}c" % ns["m"]):
    f, v = c.find("m:f", ns), c.find("m:v", ns)
    t = "".join(x.text or "" for x in c.iter("{%s}t" % ns["m"]))
    if f is not None: res.append([c.get("r"), "f", (f.text or "") + " = " + (v.text if v is not None else "")])
    elif v is not None: res.append([c.get("r"), "n", v.text])
    elif t: res.append([c.get("r"), "s", t])
print(json.dumps(res))`, xlsx], { encoding: "utf8" });
  return JSON.parse(out);
}

async function run(browser, url, keyPrefix, cfg, file) {
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(url);
  await page.evaluate(([p, c, cl]) => {
    localStorage.clear();
    const set = (k, v) => localStorage.setItem(p + k, JSON.stringify(v));
    for (const k of ["users", "boxes", "aiMode", "packs", "erp", "selected", "agents", "maint", "care"]) set(k, c[k]);
    set("client", cl); set("lang", "en");
    localStorage.setItem("ywsp-lang", "en");
  }, [keyPrefix, cfg, client]);
  await page.reload();
  await page.waitForTimeout(300);
  const amounts = await page.evaluate(ids => Object.fromEntries(ids.map(id => [id, document.getElementById(id)?.textContent.trim()])), AMOUNTS);
  const rows = await page.evaluate(() => [...document.querySelectorAll("#rows .v")].map(e => e.textContent.trim()));
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#xlsxBtn")]);
  await dl.saveAs(file);
  await ctx.close();
  return { amounts, rows, name: dl.suggestedFilename(), cells: cells(file) };
}

const oldSrv = await serve(tmp), newSrv = await serve(path.join(ROOT, "dist"));
const browser = await launch();
let fail = 0;
for (const [i, cfg] of CONFIGS.entries()) {
  const a = await run(browser, oldSrv.url, "yw-ai-", cfg, path.join(tmp, `old-${i}.xlsx`));
  const b = await run(browser, newSrv.url + "#/quote", "yw-ai-", cfg, path.join(tmp, `new-${i}.xlsx`));
  console.log(`\n${i + 1}. ${cfg.name}`);
  for (const id of AMOUNTS) {
    const ok = a.amounts[id] === b.amounts[id];
    if (!ok) fail++;
    console.log(`   ${ok ? "ok  " : "DIFF"} ${id.padEnd(9)} old ${a.amounts[id]}  new ${b.amounts[id]}`);
  }
  if (JSON.stringify(a.rows) !== JSON.stringify(b.rows)) { fail++; console.log(`   DIFF breakdown rows old ${a.rows} new ${b.rows}`); }
  else console.log(`   ok   breakdown rows ${a.rows.join(" · ")}`);
  const A = new Map(a.cells.map(c => [c[0], c])), B = new Map(b.cells.map(c => [c[0], c]));
  let nums = 0, nd = 0; const textDiffs = [];
  for (const ref of new Set([...A.keys(), ...B.keys()])) {
    const x = A.get(ref), y = B.get(ref);
    if (x?.[1] === "s" && y?.[1] === "s") { if (x[2] !== y[2]) textDiffs.push([ref, x[2], y[2]]); continue; }
    nums++;
    if (JSON.stringify(x) !== JSON.stringify(y)) { nd++; fail++; console.log(`   DIFF Excel ${ref}: old ${JSON.stringify(x)} new ${JSON.stringify(y)}`); }
  }
  console.log(`   ${nd ? "DIFF" : "ok  "} Excel: ${nums} number/formula cells identical${nd ? ` except ${nd}` : ""}; file name ${a.name === b.name ? "same" : `old "${a.name}" new "${b.name}"`}`);
  for (const [ref, x, y] of textDiffs) console.log(`   text ${ref}: "${x.slice(0, 90)}" → "${y.slice(0, 90)}"`);
}
await browser.close(); oldSrv.close(); newSrv.close();
console.log(fail ? `\n${fail} difference(s) in amounts or Excel numbers` : "\nAll amounts and Excel numbers match the old estimator.");
process.exit(fail ? 1 : 0);
