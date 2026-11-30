#!/usr/bin/env node
// npm run build [-- --strict]
// 1. checks the build data (library cases, pricing.yaml §3.2 rules, tokens);
// 2. runs the library's own validator (build.py --strict --check) on the pinned submodule;
// 3. vite build → dist/.
// --strict: any warning fails the build (CI and before every push).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { build } from "vite";
import { collect, loadPack, ROOT } from "./lib/data.mjs";
import { lint } from "./lib/lint.mjs";

const strict = process.argv.includes("--strict");
const r = collect();
const l = lint(r);
const errors = [...r.errors, ...l.errors], warnings = [...r.warnings, ...l.warnings];

// The library's own rules, on the pinned submodule (read-only: --check writes nothing).
const libDir = path.join(ROOT, loadPack().cases.source);
const py = [path.join(ROOT, ".venv/bin/python"), "python3"].find(p => p === "python3" || fs.existsSync(p));
const lib = spawnSync(py, ["build.py", "--strict", "--check"], { cwd: libDir, encoding: "utf8" });
if (lib.error) errors.push(`library build.py could not run (${lib.error.message}); install Python 3 + PyYAML`);
else if (lib.status !== 0) errors.push(`library build.py --strict failed:\n${(lib.stdout + lib.stderr).trim()}`);
else console.log("library  " + (lib.stdout.trim().split("\n").pop() || "ok"));

for (const w of warnings) console.log("warning  " + w);
for (const e of errors) console.log("ERROR    " + e);
console.log(`checks   ${errors.length} error(s), ${warnings.length} warning(s)${strict ? " (strict)" : ""}`);
if (errors.length || (strict && warnings.length)) process.exit(1);

await build({ configFile: path.join(ROOT, "vite.config.mjs"), logLevel: "warn" });
console.log("built    dist/");
