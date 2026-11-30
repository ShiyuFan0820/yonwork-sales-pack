// Build-time data for the Sales Pack: pack.yaml, the case library (read-only submodule),
// Quotation pricing, and design tokens. Plain ESM (no TypeScript) so it runs on Node 20 and in Vite.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as yaml from "js-yaml";
import { loadSharing } from "./sharing.mjs";
import { loadDemo } from "./demo.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rd = p => fs.readFileSync(p, "utf8");
const loadYaml = p => yaml.load(rd(p)) || {};

const VIDEO_EXT = new Set([".mp4", ".mov", ".m4v", ".webm"]);
const HTML_EXT = new Set([".html", ".htm"]);
const SYSTEMS = ["YonBIP", "YonSuite", "NCC"];
const LANES = ["user", "ai", "erp"];
// Same clean-up as the library's build.py: trim, and drop spaces YAML folding puts between CJK characters.
const CJK_GAP = /(?<=[　-鿿＀-￯])\s+(?=[　-鿿＀-￯])/g;
const s = v => (v == null ? "" : String(v).trim().replace(CJK_GAP, ""));

export function loadPack(root = ROOT) {
  return loadYaml(path.join(root, "pack.yaml"));
}

export function loadTokens(root = ROOT) {
  return JSON.parse(rd(path.join(root, "packages/tokens/tokens.json")));
}

/** CSS custom properties from tokens.json: color.brand → --brand, font.display → --display, … */
export function tokensCss(tokens) {
  const v = [];
  for (const [k, val] of Object.entries(tokens.color)) v.push(`--${k}:${val}`);
  const f = tokens.font;
  v.push(`--cjk:${f.cjk}`, `--font:${f.body}`, `--display:${f.display}`);
  for (const [k, val] of Object.entries(tokens.radius)) v.push(`--r-${k}:${val}`);
  for (const [k, val] of Object.entries(tokens.effect || {})) v.push(`--${k}:${val}`);
  for (const [k, val] of Object.entries(tokens.motion)) v.push(`--${k === "ease" ? "ease" : "t-" + k}:${val}`);
  return `:root{${v.join(";")}}\n`;
}

/** The library's card pictures, taken from its own template so there is one source.
 *  The template defines helpers then `const VIS = {...}` and `const visual = …`; we run that slice. */
function loadVisuals(libRoot, errors) {
  const html = rd(path.join(libRoot, "template/index.html"));
  const a = html.indexOf("const paper = "), b = html.indexOf("const visual = ");
  if (a < 0 || b < a) { errors.push("cases: could not find the card pictures (VIS) in the library template"); return {}; }
  try {
    return new Function(`${html.slice(a, b)}\nreturn VIS;`)();
  } catch (e) {
    errors.push(`cases: the library's card pictures failed to load: ${e.message}`);
    return {};
  }
}

function content(c) {
  return {
    title: s(c.title), summary: s(c.summary), description: s(c.description), industry: s(c.industry),
    pain_points: (c.pain_points || []).map(p => ({ title: s(p.title), detail: s(p.detail) })),
    flow: (c.flow || []).map(f => ({ step: s(f.step), lane: s(f.lane), note: s(f.note), edge: s(f.edge), type: s(f.type) })),
  };
}

function demoFiles(libRoot, c) {
  const found = [], seen = new Set();
  for (const v of c.demo_video || []) {
    const f = path.join(libRoot, s(v.path));
    if (fs.existsSync(f)) { found.push({ name: path.basename(f), label: s(v.label), label_en: s(v.label_en) }); seen.add(path.resolve(f)); }
  }
  const dir = path.join(libRoot, "videos", s(c.id));
  if (fs.existsSync(dir)) {
    for (const n of fs.readdirSync(dir).sort()) {
      const f = path.join(dir, n), ext = path.extname(n).toLowerCase();
      if ((VIDEO_EXT.has(ext) || HTML_EXT.has(ext)) && !seen.has(path.resolve(f)))
        found.push({ name: n, label: path.parse(n).name, label_en: path.parse(n).name, html: HTML_EXT.has(ext) });
    }
  }
  return found.map(x => ({ ...x, html: HTML_EXT.has(path.extname(x.name).toLowerCase()) }));
}

/** Read the case library the same way its build.py does (normalize()), without copying any video. */
export function loadLibrary(root = ROOT, pack = loadPack(root)) {
  const errors = [], warnings = [];
  const libRoot = path.join(root, pack.cases.source);
  if (!fs.existsSync(path.join(libRoot, "site.yaml"))) {
    errors.push(`cases: ${pack.cases.source} is empty. Run: git submodule update --init`);
    return { site: { domains: [], statuses: [] }, cases: [], visuals: {}, errors, warnings };
  }
  const site = loadYaml(path.join(libRoot, "site.yaml"));
  const pub = pack.cases.public_url.replace(/\/?$/, "/");
  const cases = [];
  const dir = path.join(libRoot, "cases");
  for (const d of fs.readdirSync(dir).sort()) {
    const sub = path.join(dir, d);
    if (!fs.statSync(sub).isDirectory()) continue;
    for (const f of fs.readdirSync(sub).sort().filter(n => /\.ya?ml$/.test(n))) {
      let c;
      try { c = loadYaml(path.join(sub, f)); } catch (e) { errors.push(`cases/${d}/${f}: YAML error ${e.message}`); continue; }
      if (!c.id || !c.en || !c.flow) { errors.push(`cases/${d}/${f}: missing id, en or flow (run the library's build.py --strict)`); continue; }
      const files = demoFiles(libRoot, c);
      const status = (Array.isArray(c.status) ? c.status : [c.status]).filter(Boolean).map(s).filter(x => x !== "ready");
      if (files.length) status.unshift("ready");
      const id = s(c.id);
      cases.push({
        id, domain: s(c.domain), status, owner: s(c.owner), system: s(c.system) || "ERP", visual: s(c.visual),
        systems: SYSTEMS.filter(x => (c.systems || []).includes(x)), example: !!c.example,
        // Play Demo opens the library's public site in a new tab: one HTML dashboard directly, videos in its player.
        demo: files.length ? {
          href: files.length === 1 && files[0].html ? `${pub}videos/${encodeURIComponent(id)}/${encodeURIComponent(files[0].name)}` : `${pub}#/video/${encodeURIComponent(id)}`,
          count: files.length,
        } : null,
        zh: content(c), en: content(c.en),
      });
    }
  }
  const visuals = loadVisuals(libRoot, errors);
  for (const c of cases) if (c.visual && !visuals[c.visual]) warnings.push(`cases/${c.id}: visual "${c.visual}" has no picture`);
  return {
    site: { title: s(site.title), title_en: s(site.title_en), bold_owner: s(site.bold_owner), domains: site.domains, statuses: site.statuses },
    cases, visuals, errors, warnings,
  };
}

/** Quotation catalogue = pricing.yaml (prices, order) + library text. See apps/quote/pricing.yaml. */
export function loadWorkflows(root = ROOT, lib) {
  const errors = [], warnings = [];
  const P = loadYaml(path.join(root, "apps/quote/pricing.yaml"));
  const byId = new Map(lib.cases.map(c => [c.id, c]));
  const only = new Map((P.estimator_only || []).map(w => [w.id, w]));
  const seen = new Set(), out = [];
  for (const p of P.workflows || []) {
    if (seen.has(p.id)) { errors.push(`pricing.yaml: ${p.id} is listed twice`); continue; }
    seen.add(p.id);
    if (p.price != null && !(typeof p.price === "number" && p.price >= 0)) errors.push(`pricing.yaml: ${p.id} price must be a number or null`);
    const base = { id: p.id, price: p.price ?? null, tbc: !!p.tbc };
    const c = byId.get(p.id), o = only.get(p.id);
    if (c && o) errors.push(`pricing.yaml: ${p.id} is a library case and also in estimator_only`);
    if (c) {
      out.push({ ...base, d: c.domain, visual: c.visual, case: true,
        en: c.en.title, zh: c.zh.title, sum: c.en.summary, sum_zh: c.zh.summary, desc: c.en.description, desc_zh: c.zh.description,
        flow: c.en.flow.map((f, i) => ({ s: f.step, n: f.note, s_zh: c.zh.flow[i]?.step ?? "", n_zh: c.zh.flow[i]?.note ?? "", l: f.lane })) });
    } else if (o) {
      for (const k of ["domain", "title", "summary", "description", "flow"]) if (!o[k]) errors.push(`pricing.yaml: estimator_only ${p.id} is missing ${k}`);
      if (!o.flow) continue;
      for (const f of o.flow) if (!LANES.includes(f.lane)) errors.push(`pricing.yaml: estimator_only ${p.id} has a step with lane "${f.lane}"`);
      out.push({ ...base, d: o.domain, visual: o.visual || "", case: false,
        en: s(o.title.en), zh: s(o.title.zh), sum: s(o.summary.en), sum_zh: s(o.summary.zh), desc: s(o.description.en), desc_zh: s(o.description.zh),
        flow: o.flow.map(f => ({ s: s(f.step.en), n: s(f.note?.en), s_zh: s(f.step.zh), n_zh: s(f.note?.zh), l: f.lane })) });
    } else {
      errors.push(`pricing.yaml: ${p.id} is priced but is neither a library case nor in estimator_only`);
    }
  }
  for (const id of only.keys()) if (!seen.has(id)) errors.push(`pricing.yaml: estimator_only ${id} is not listed under workflows`);
  for (const c of lib.cases) {
    if (seen.has(c.id)) continue;
    warnings.push(`pricing.yaml: library case ${c.id} has no price entry (shown in Quotation as "Not priced yet")`);
    out.push({ id: c.id, price: null, tbc: false, d: c.domain, visual: c.visual, case: true,
      en: c.en.title, zh: c.zh.title, sum: c.en.summary, sum_zh: c.zh.summary, desc: c.en.description, desc_zh: c.zh.description,
      flow: c.en.flow.map((f, i) => ({ s: f.step, n: f.note, s_zh: c.zh.flow[i]?.step ?? "", n_zh: c.zh.flow[i]?.note ?? "", l: f.lane })) });
  }
  return { workflows: out, errors, warnings };
}

/** Everything the site needs at build time, plus all build messages. */
export function collect(root = ROOT) {
  const pack = loadPack(root);
  const lib = loadLibrary(root, pack);
  const wf = loadWorkflows(root, lib);
  const sh = loadSharing(root, lib);
  const dm = loadDemo(root, lib);
  const tokens = loadTokens(root);
  return {
    data: {
      pack: { name: pack.name, label: pack.label, default_lang: pack.default_lang, tools: pack.tools, cases_public_url: pack.cases.public_url, quote_terms_url: pack.quote.terms_url },
      site: lib.site, cases: lib.cases, visuals: lib.visuals, workflows: wf.workflows,
      playbooks: (dm.demo?.playbooks || []).map(p => p.id),
    },
    sharing: sh.content,
    demo: dm.demo,
    tokens,
    errors: [...lib.errors, ...wf.errors, ...sh.errors, ...dm.errors],
    warnings: [...lib.warnings, ...wf.warnings, ...sh.warnings, ...dm.warnings],
    watch: [path.join(root, "pack.yaml"), path.join(root, "apps/quote/pricing.yaml"), path.join(root, "packages/tokens/tokens.json"),
      path.join(root, pack.cases.source, "site.yaml"), ...sh.watch, ...dm.watch],
  };
}
