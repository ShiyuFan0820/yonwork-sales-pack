#!/usr/bin/env node
// One-off importer for the AI Sales Kit's demo playbooks (round 2 §F.5.3; kept for re-imports).
//   node scripts/import_kit.mjs <path to the kit's single-file HTML>
// Reads only the kit's data block (DOMAINS, INTRO, CASES), evaluates it in an empty sandbox (node:vm: no DOM,
// no require, no network, 1 s timeout), and writes:
//   apps/demo/content/intro.yaml, apps/demo/content/playbooks/<case-id>.yaml   (EN/ZH side by side, same shape)
//   apps/demo/assets/<group>/<name>.webp                                       (every embedded screenshot, ≤1600 px wide)
// After an import, the YAML files are the source. The kit's Pitch, Case library and Pricing pages are not imported.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import * as yaml from "js-yaml";
import { ROOT } from "./lib/data.mjs";

const src = process.argv[2];
if (!src || !fs.existsSync(src)) { console.error("usage: node scripts/import_kit.mjs <kit.html>"); process.exit(1); }
const html = fs.readFileSync(src, "utf8");
const a = html.indexOf("/* ====== 数据"), b = a < 0 ? -1 : html.indexOf("</script>", a);
if (a < 0 || b < 0) { console.error("Couldn't find the kit's data block (DOMAINS … CASES)."); process.exit(1); }

// pull the embedded images out first so the sandbox only sees short placeholders
const images = [];
const block = html.slice(a, b).replace(/data:image\/([a-z+]+);base64,([A-Za-z0-9+/=]+)/g, (_, type, data) => { images.push({ type, data }); return `IMG:${images.length - 1}`; });
const data = JSON.parse(vm.runInNewContext(block + "\n;JSON.stringify({ DOMAINS, INTRO, CASES })", Object.create(null), { timeout: 1000 }));

const OUT = path.join(ROOT, "apps/demo"), ASSETS = path.join(OUT, "assets"), CONTENT = path.join(OUT, "content");
fs.rmSync(ASSETS, { recursive: true, force: true });
fs.mkdirSync(path.join(CONTENT, "playbooks"), { recursive: true });
const written = [];
function saveImage(ref, group, name) {
  const m = /^IMG:(\d+)$/.exec(ref || ""); if (!m) return ref;
  const img = images[+m[1]], dir = path.join(ASSETS, group); fs.mkdirSync(dir, { recursive: true });
  const ext = img.type === "jpeg" ? "jpg" : img.type.replace("svg+xml", "svg");
  const f = path.join(dir, `${name}.${ext}`); fs.writeFileSync(f, Buffer.from(img.data, "base64")); written.push(f);
  return path.relative(OUT, f).replace(/\.[a-z]+$/, ".webp");
}
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// intro: sign in + know YonWork
const I = structuredClone(data.INTRO);
I.login.cover = saveImage(I.login.cover, "login", "cover");
I.login.steps.forEach((s, i) => { s.img = saveImage(s.img, "login", `step-${i + 1}`); });
I.tour.cover = saveImage(I.tour.cover, "tour", "cover");
I.tour.pages.forEach(p => (p.shots || []).forEach((s, i) => { s.img = saveImage(s.img, "tour", `${slug(p.label || p.name.en)}-${i + 1}`); }));
const head = "# Imported from the AI Sales Kit by scripts/import_kit.mjs. This file is now the source: edit it here.\n" +
  "# Text is { zh, en } side by side; **bold** is kept as written. Images live in apps/demo/assets/.\n";
fs.writeFileSync(path.join(CONTENT, "intro.yaml"), head + yaml.dump({ domains: data.DOMAINS, ...I }, { lineWidth: 140, noRefs: true }));

// playbooks: one file per case
for (const c0 of data.CASES) {
  const c = structuredClone(c0);
  (c.shots || []).forEach((s, i) => { s.img = saveImage(s.img, c.id, `result-${i + 1}`); });
  for (const k of Object.keys(c)) if (Array.isArray(c[k])) c[k].forEach((x, i) => { if (x && typeof x === "object" && "img" in x) x.img = saveImage(x.img, c.id, `${k}-${i + 1}`); });
  fs.writeFileSync(path.join(CONTENT, "playbooks", `${c.id}.yaml`), head + yaml.dump(c, { lineWidth: 140, noRefs: true }));
}

// screenshots → WebP, at most 1600 px wide (Pillow in the dev venv)
const py = path.join(ROOT, ".venv/bin/python");
if (fs.existsSync(py) && written.length) {
  execFileSync(py, ["-I", "-c", `
import sys, os
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f)
    if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    if im.mode not in ("RGB", "RGBA"): im = im.convert("RGBA")
    out = os.path.splitext(f)[0] + ".webp"
    tmp = out + ".tmp"
    im.save(tmp, "WEBP", quality=82, method=6)
    if f != out: os.remove(f)
    os.replace(tmp, out)
`, ...written]);
}
console.log(`imported ${data.CASES.length} playbooks, intro (sign in + ${I.tour.pages.length} screens), ${written.length} screenshots → apps/demo/`);
