// Privacy and honesty lint for the Sales Pack (brief §7). Runs in every build.
// - raw/denylist.txt (git-ignored, one term per line) must not appear anywhere in tracked source.
// - Runtime code makes no third-party requests: the only external host allowed in shell/cases/ui code is
//   the library's public URL (Play Demo, opened in a new tab by the user).
// - No prices outside Quotation.
// The Sharing deck's content lint (case ids/titles/industries, limits, facts, confirm:, origin: proposed) is scripts/lib/sharing.mjs.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, loadPack } from "./data.mjs";

const TEXT = /\.(m?[jt]s|css|html|ya?ml|json|md|txt|py)$/;
// XML namespaces written into the Excel/PPTX files are identifiers, not requests.
const NS_HOSTS = ["schemas.openxmlformats.org", "schemas.microsoft.com", "www.w3.org", "purl.org"];

function tracked() {
  try {
    return execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: ROOT, encoding: "utf8" })
      .split("\n").filter(f => f && TEXT.test(f) && !f.startsWith("sources/") && fs.existsSync(path.join(ROOT, f)));
  } catch { return []; }
}

export function lint(r) {
  const errors = [], warnings = [];
  const files = tracked();
  const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

  // 1. Denylist (never printed: the message names the file only).
  const dl = path.join(ROOT, "raw/denylist.txt");
  if (fs.existsSync(dl)) {
    const terms = fs.readFileSync(dl, "utf8").split("\n").map(t => t.trim()).filter(t => t && !t.startsWith("#"));
    for (const f of files) {
      const t = read(f).toLowerCase();
      const n = terms.filter(x => t.includes(x.toLowerCase())).length;
      if (n) errors.push(`${f}: contains ${n} term(s) from raw/denylist.txt`);
    }
  }

  // 2. Third-party hosts in runtime code.
  const pack = loadPack();
  const allowed = [new URL(pack.cases.public_url).host, new URL(pack.quote.terms_url).host];
  const runtime = files.filter(f => /^(apps\/(shell|cases|quote|sharing)|packages)\//.test(f) && /\.(m?[jt]s|css|html)$/.test(f) && !f.startsWith("apps/sharing/vendor/"));
  for (const f of runtime) {
    for (const m of read(f).matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) {
      const host = m[1].toLowerCase();
      if (!allowed.includes(host) && !NS_HOSTS.includes(host)) errors.push(`${f}: external URL ${m[0]} (no third-party requests at runtime)`);
    }
    if (/fonts\.googleapis|fonts\.gstatic|\/\/[^"'\s]*cdn[.-]|unpkg\.com|jsdelivr|googletagmanager|google-analytics|gtag\(/i.test(read(f))) errors.push(`${f}: CDN, font service or analytics reference`);
  }

  // 3. No prices outside Quotation.
  for (const f of files.filter(f => /^(apps\/(shell|cases|sharing)|packages)\//.test(f) && !f.endsWith(".d.ts") && !f.startsWith("apps/sharing/vendor/") && !/\.md$/.test(f)))
    if (/S\$\s?\d|SGD\s?\d|\bprice\s*:/i.test(read(f))) errors.push(`${f}: price-like text outside Quotation`);

  return { errors, warnings };
}
