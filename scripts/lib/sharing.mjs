// Sharing deck content: load, validate and lint (port of the deck builder's build.py + lint.py, plus brief §5.5 / §8).
// Produces CONTENT for virtual:sharing. Every message is an error or a warning; `npm run build -- --strict` fails on both.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";

const APP = "apps/sharing";
const FRAME = ["cover", "agenda", "thank-you"];
const DEPTHS = ["core", "detail", "appendix"];
const RUNTIME_VARS = new Set(["client", "byline", "preset.title", "preset.subtitle"]);
const PLACEHOLDER = /\{\{\s*([\w.]+)\s*\}\}/g;
const REQUIRED = ["id", "section", "title", "layout", "minutes", "origin", "slide"];
const ORIGINS = ["extracted", "approved", "proposed"];

// lint (deck builder lint.py)
const LIMITS = { heading: [70, 30], lede: [160, 70], source: [200, 120], footnote: [200, 100], question: [120, 60], foundation: [110, 50], note: [160, 70], _default: [110, 50] };
const NO_LIMIT = new Set(["id", "url", "badge", "n", "icon", "tone", "date", "kind", "auto", "from", "threshold", "cells", "now", "hot", "highlight", "future"]);
const MODEL_NAMES = /\b(GPT-?\d|ChatGPT|Claude|OpenAI|Anthropic|Gemini|Llama|Qwen|DeepSeek|Mistral|GB10|NVIDIA)\b/i;
const PRICE = /(S\$|US\$|\$\s?\d|\d\s?(SGD|USD)\b)/;
const PERCENT = /\d\s?%/;
const CLAIMS = /\b(deployed (at|for|in)|live at|our clients (saw|got|cut|saved)|reduced .{0,20} by \d|saved \d|guarantee[sd]?)\b/i;
const CJK = /[⺀-鿿가-힯豈-﫿︰-﹏＀-￯]/;
const cjkLen = s => [...s].filter(c => CJK.test(c)).length;

const load = p => yaml.load(fs.readFileSync(p, "utf8"));
function* leaves(node, p = "") {
  if (Array.isArray(node)) for (const [i, v] of node.entries()) yield* leaves(v, `${p}[${i}]`);
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) yield* leaves(v, p ? `${p}.${k}` : k);
  else if (typeof node === "string") yield [p, node];
}
const fieldOf = p => p.split(/[.[\]]/).filter(x => x && !/^\d+$/.test(x)).pop() || p;
const shape = v => Array.isArray(v) ? v.map(shape) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : "·";

function factLookup(facts, p, lang) {
  let node = facts, parent = null, key = null;
  for (const part of p.split(".")) {
    if (!node || typeof node !== "object" || !(part in node)) return null;
    parent = node; key = part; node = node[part];
  }
  if (lang === "zh" && parent && `${key}_zh` in parent) node = parent[`${key}_zh`];
  if (node && typeof node === "object" && !(node instanceof Date)) return null;
  return node instanceof Date ? node.toISOString().slice(0, 10) : String(node);
}
function staleFacts(facts, today, prefix = "") {
  const out = [];
  for (const [k, v] of Object.entries(facts || {})) {
    if (v && typeof v === "object" && !(v instanceof Date)) {
      const rb = v.review_by instanceof Date ? v.review_by.toISOString().slice(0, 10) : v.review_by;
      if (rb && String(rb) < today) out.push(prefix + k);
      out.push(...staleFacts(v, today, `${prefix}${k}.`));
    }
  }
  return out;
}
function resolve(v, facts, lang, where, used, err) {
  if (typeof v === "string") return v.replace(PLACEHOLDER, (all, key) => {
    if (RUNTIME_VARS.has(key)) return all;
    if (key.startsWith("facts.")) {
      const r = factLookup(facts, key.slice(6), lang);
      if (r == null) { err(`${where}: unknown fact placeholder {{${key}}}`); return all; }
      used.add(key.slice(6)); return r;
    }
    err(`${where}: unknown placeholder {{${key}}}`); return all;
  });
  if (Array.isArray(v)) return v.map(x => resolve(x, facts, lang, where, used, err));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolve(x, facts, lang, where, used, err)]));
  return v;
}

/** Words that would put a case, client or industry example into a deck (brief §8). */
function caseTerms(lib) {
  const terms = new Map();
  const add = (t, why) => { t = String(t || "").trim(); if (t.length >= 4 && !/^(general|通用)$/i.test(t)) terms.set(t.toLowerCase(), why); };
  for (const c of lib?.cases || []) {
    add(c.id, `case id ${c.id}`);
    add(c.en?.title, `case title (${c.id})`); add(c.zh?.title, `case title (${c.id})`);
    add(c.en?.industry, "an industry from the case library"); add(c.zh?.industry, "an industry from the case library");
  }
  return terms;
}

export function loadSharing(root, lib, today = new Date().toISOString().slice(0, 10)) {
  const errors = [], warnings = [];
  const err = m => errors.push(m), warn = m => warnings.push(m);
  const base = path.join(root, APP);
  const site = load(path.join(base, "site.yaml"));
  const facts = load(path.join(base, "content/facts.yaml"));
  const i18n = load(path.join(base, "app/i18n.yaml"));
  const SECTIONS = ["frame", ...Object.keys(site.sections || {})];
  const layoutsDir = path.join(base, "layouts");
  const have = f => fs.existsSync(path.join(layoutsDir, f));
  const stale = new Set(staleFacts(facts, today));
  for (const f of stale) warn(`${APP}/content/facts.yaml: '${f}' is past its review_by date; check it before use`);
  const terms = caseTerms(lib);

  const modules = {}, files = [];
  for (const sec of fs.readdirSync(path.join(base, "content/modules")).sort())
    for (const f of fs.readdirSync(path.join(base, "content/modules", sec)).sort())
      if (f.endsWith(".yaml")) files.push(path.join(base, "content/modules", sec, f));

  for (const p of files) {
    const rel = path.relative(root, p), m = load(p) || {};
    const miss = REQUIRED.filter(f => !(f in m));
    if (miss.length) { err(`${rel}: missing field(s) ${miss.join(", ")}`); continue; }
    if (path.basename(p, ".yaml") !== m.id) err(`${rel}: file name must match id '${m.id}'`);
    if (modules[m.id]) err(`${rel}: duplicate id '${m.id}'`);
    if (!SECTIONS.includes(m.section) || path.basename(path.dirname(p)) !== m.section) err(`${rel}: section '${m.section}' must be one of ${SECTIONS.join(", ")} and match its folder`);
    if (!have(`${m.layout}.html.js`) || !have(`${m.layout}.pptx.js`)) err(`${rel}: layout '${m.layout}' needs layouts/${m.layout}.html.js and .pptx.js`);
    if (!ORIGINS.includes(m.origin)) err(`${rel}: origin must be ${ORIGINS.join(" | ")}`);
    if ("confirm" in m && typeof m.confirm !== "boolean") err(`${rel}: confirm must be true or false`);
    if ("confirm" in m && !m.claim) err(`${rel}: confirm: true needs a claim: line (what the owner ticks in Review)`);
    for (const b of ["notes", "inputs"]) if (b in m || b in (m.slide || {}) || b in (m.zh || {})) err(`${rel}: modules may not have '${b}'`);
    if (typeof m.minutes !== "number" || m.minutes <= 0) err(`${rel}: minutes must be a positive number`);
    let zhRaw = m.zh;
    if (zhRaw == null) { warn(`${rel}: no zh: block yet (Chinese falls back to English)`); zhRaw = m.slide; }
    else {
      if (JSON.stringify(shape(zhRaw)) !== JSON.stringify(shape(m.slide))) err(`${rel}: zh: must have exactly the same keys and list lengths as slide:`);
      if (!["draft", "reviewed"].includes(m.zh_status)) err(`${rel}: zh_status must be draft | reviewed`);
    }

    // content lint, per language
    for (const [block, lang, data] of [["slide", "en", m.slide], ["zh", "zh", zhRaw]]) {
      for (const [p2, text] of leaves(data)) {
        const f = fieldOf(p2), plain = text.replace(/\{\{[^}]+\}\}/g, "");
        if (PRICE.test(plain)) err(`${rel}: ${block}.${p2}: looks like a price (prices live in Quotation only)`);
        if (MODEL_NAMES.test(plain)) err(`${rel}: ${block}.${p2}: model/hardware/provider name; put it in content/facts.yaml`);
        if (PERCENT.test(plain)) err(`${rel}: ${block}.${p2}: % figure; put statistics in content/facts.yaml`);
        if (CLAIMS.test(plain)) err(`${rel}: ${block}.${p2}: reads like a deployment/result claim`);
        const low = plain.toLowerCase();
        for (const [t, why] of terms) if (low.includes(t)) err(`${rel}: ${block}.${p2}: contains ${why}; decks carry no cases, clients or industries`);
        if (NO_LIMIT.has(f) || text.includes("{{")) continue;
        const [en, zh] = LIMITS[f] || LIMITS._default;
        if (lang === "en" && text.length > en) warn(`${rel}: slide.${p2} is ${text.length} chars (limit ${en})`);
        if (lang === "zh" && cjkLen(text) > zh) warn(`${rel}: zh.${p2} is ${cjkLen(text)} Chinese characters (limit ${zh})`);
      }
    }

    const used = new Set();
    const en = resolve(m.slide, facts, "en", rel, used, err), zh = resolve(zhRaw, facts, "zh", rel, used, err);
    modules[m.id] = {
      id: m.id, section: m.section, kp: m.kp || "", title: m.title, title_zh: m.title_zh || m.title, layout: m.layout, minutes: m.minutes,
      origin: m.origin, confirm: !!m.confirm, claim: m.claim || "", zh_status: m.zh == null ? "missing" : m.zh_status,
      exportable: m.origin !== "proposed" && !m.confirm,
      facts: [...used].sort(),
      stale: [...used].filter(f => [...stale].some(s => f === s || f.startsWith(s + "."))).sort(),
      slide: { en, zh },
    };
  }

  // site.yaml: sections, shared core, packages
  const rel = `${APP}/site.yaml`;
  const checkList = (list, where) => {
    if (!Array.isArray(list) || !list.length) { err(`${rel}: ${where} must be a non-empty list`); return; }
    const seen = new Set();
    for (const e of list) {
      const [id, depth, sec] = Array.isArray(e) ? e : [];
      if (!modules[id]) { err(`${rel}: ${where}: unknown module '${id}'`); continue; }
      if (seen.has(id)) err(`${rel}: ${where}: '${id}' is listed twice`);
      seen.add(id);
      if (!DEPTHS.includes(depth)) err(`${rel}: ${where}: '${id}' depth must be ${DEPTHS.join(" | ")}`);
      if (sec && !(sec in site.sections)) err(`${rel}: ${where}: '${id}' section override '${sec}' is not a section`);
      if (FRAME.includes(id) && where !== "shared") err(`${rel}: ${where}: '${id}' belongs to the shared frame only`);
    }
  };
  checkList(site.shared, "shared");
  const sharedIds = (site.shared || []).map(e => e[0]);
  if (sharedIds[0] !== "cover" || sharedIds[1] !== "agenda" || !sharedIds.includes("thank-you")) err(`${rel}: shared must start with cover, agenda and include thank-you`);
  for (const [k, p] of Object.entries(site.packages || {})) {
    for (const f of ["key", "name", "blurb", "title", "subtitle"]) if (!p[f]) err(`${rel}: packages.${k} needs '${f}'`);
    for (const f of ["name", "blurb", "title", "subtitle"]) if (p[f] && !(p[f].en && p[f].zh)) err(`${rel}: packages.${k}.${f} needs en and zh`);
    checkList(p.points, `packages.${k}.points`);
  }
  for (const [k, v] of Object.entries(site.legacy_stages || {})) if (!site.packages?.[v]) err(`${rel}: legacy_stages.${k} → unknown package '${v}'`);
  for (const [k, v] of Object.entries(site.deck_labels || {})) if (!(v?.en && v?.zh)) err(`${rel}: deck_labels.${k} needs en and zh`);
  for (const [k, v] of Object.entries(site.sections || {})) if (!(v.en && v.zh && v.summary?.en && v.summary?.zh)) err(`${rel}: sections.${k} needs en, zh and summary`);
  const listed = new Set([...sharedIds, ...Object.values(site.packages || {}).flatMap(p => (p.points || []).map(e => e[0]))]);
  for (const id of Object.keys(modules)) if (!listed.has(id)) warn(`${APP}/content/modules: '${id}' is in no package or the shared core`);
  for (const [grp, items] of Object.entries(i18n || {}))
    for (const [k, v] of Object.entries(items || {})) if (!(v?.en && v?.zh)) err(`${APP}/app/i18n.yaml: ${grp}.${k} needs both en and zh`);

  // Exported decks are for clients: no link may point into the internal pack (brief §5.3).
  for (const [k, url] of Object.entries(facts.links || {})) {
    if (!/^https:\/\//.test(url)) err(`${APP}/content/facts.yaml: links.${k} must be a public https URL`);
    if (/sales-pack|#\/(sharing|quote|demo|cases)/i.test(url)) err(`${APP}/content/facts.yaml: links.${k} points into the internal pack; decks go to clients`);
  }

  const order = SECTIONS.flatMap(s => Object.values(modules).filter(m => m.section === s).map(m => m.id));
  const content = { version: String(site.version), built: today, site, order, i18n, modules: Object.fromEntries(order.map(id => [id, modules[id]])), links: facts.links };
  content.contentHash = crypto.createHash("sha1").update(JSON.stringify(content)).digest("hex").slice(0, 8);
  const watch = [path.join(base, "site.yaml"), path.join(base, "content/facts.yaml"), path.join(base, "app/i18n.yaml"), ...files];
  return { content, errors, warnings, watch };
}
