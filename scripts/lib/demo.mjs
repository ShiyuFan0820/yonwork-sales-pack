// Demo tab content (round 2 §F.5): apps/demo/content/intro.yaml + playbooks/<case-id>.yaml, checked at build time.
// Errors: a playbook id that isn't a library case; a { zh, en } pair with one side missing; an image path that doesn't
// exist; anything that looks like a real secret (passwords, tokens, app passwords); a price.
import fs from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";

const SECRET = [
  [/"?password"?\s*[:=]\s*"(?!\*+")[^"]{3,}"/i, "a password value (use \"********\")"],
  [/\b(sk|pk|rk)-[A-Za-z0-9_-]{16,}/, "an API key"], [/\bgh[pousr]_[A-Za-z0-9]{20,}/, "a GitHub token"], [/\bAKIA[0-9A-Z]{16}\b/, "an AWS key"],
  [/\bxox[abp]-[A-Za-z0-9-]{10,}/, "a Slack token"], [/\b[a-z]{4} [a-z]{4} [a-z]{4} [a-z]{4}\b(?=.*app password)/i, "an app password"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "a private key"], [/\bBearer\s+[A-Za-z0-9._-]{20,}/, "a bearer token"],
];
const PRICE = /(S\$\s?\d|US\$\s?\d|\bSGD\s?\d[\d,]*\b|\$\s?\d)/;

function* strings(node, p = "") {
  if (Array.isArray(node)) for (const [i, v] of node.entries()) yield* strings(v, `${p}[${i}]`);
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) yield* strings(v, p ? `${p}.${k}` : k);
  else if (typeof node === "string") yield [p, node];
}
function* pairs(node, p = "") {
  if (Array.isArray(node)) for (const [i, v] of node.entries()) yield* pairs(v, `${p}[${i}]`);
  else if (node && typeof node === "object") {
    if ("zh" in node || "en" in node) yield [p, node];
    else for (const [k, v] of Object.entries(node)) yield* pairs(v, p ? `${p}.${k}` : k);
  }
}

export function loadDemo(root, lib) {
  const errors = [], warnings = [];
  const base = path.join(root, "apps/demo"), dir = path.join(base, "content");
  if (!fs.existsSync(path.join(dir, "intro.yaml"))) return { demo: null, errors: ["apps/demo/content/intro.yaml is missing (run scripts/import_kit.mjs)"], warnings, watch: [] };
  const files = [path.join(dir, "intro.yaml"), ...fs.readdirSync(path.join(dir, "playbooks")).filter(f => f.endsWith(".yaml")).sort().map(f => path.join(dir, "playbooks", f))];
  const intro = yaml.load(fs.readFileSync(files[0], "utf8"));
  const caseIds = new Set((lib?.cases || []).map(c => c.id));
  const playbooks = [];
  for (const f of files) {
    const rel = path.relative(root, f), d = f === files[0] ? intro : yaml.load(fs.readFileSync(f, "utf8"));
    if (f !== files[0]) {
      if (path.basename(f, ".yaml") !== d.id) errors.push(`${rel}: file name must match id '${d.id}'`);
      if (!caseIds.has(d.id)) errors.push(`${rel}: '${d.id}' is not a case in the library; a playbook must belong to a library case`);
      for (const k of ["title", "summary", "meta", "prompts"]) if (!d[k]) errors.push(`${rel}: needs '${k}'`);
      playbooks.push(d);
    }
    for (const [p, o] of pairs(d)) if (!(typeof o.zh === "string" && typeof o.en === "string")) errors.push(`${rel}: ${p} needs both zh and en`);
    for (const [p, s] of strings(d)) {
      for (const [re, what] of SECRET) if (re.test(s)) errors.push(`${rel}: ${p} looks like ${what}; Demo content holds no secrets`);
      if (PRICE.test(s)) errors.push(`${rel}: ${p} looks like a price; prices live in Quotation only`);
      if (/^assets\//.test(s) && !fs.existsSync(path.join(base, s))) errors.push(`${rel}: ${p} → ${s} doesn't exist`);
    }
  }
  return { demo: { intro, playbooks }, errors, warnings, watch: files };
}
