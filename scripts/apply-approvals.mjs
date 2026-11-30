#!/usr/bin/env node
// node scripts/apply-approvals.mjs approvals.yaml
// Applies the list the owner downloads from Sharing → Review: approve → origin: approved + confirm: false;
// zh_reviewed → zh_status: reviewed. Edits only those lines in each module file, then run the strict build.
import fs from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";
import { ROOT } from "./lib/data.mjs";
const file = process.argv[2];
if (!file) { console.error("usage: node scripts/apply-approvals.mjs approvals.yaml"); process.exit(1); }
const a = yaml.load(fs.readFileSync(file, "utf8")) || {};
const base = path.join(ROOT, "apps/sharing/content/modules"), where = {};
for (const sec of fs.readdirSync(base)) for (const f of fs.readdirSync(path.join(base, sec))) where[f.replace(/\.yaml$/, "")] = path.join(base, sec, f);
let n = 0;
const edit = (id, fn) => { if (!where[id]) { console.error(`unknown module: ${id}`); process.exitCode = 1; return; } const p = where[id]; fs.writeFileSync(p, fn(fs.readFileSync(p, "utf8"))); n++; };
for (const id of a.approve || []) edit(id, s => s.replace(/^origin: proposed$/m, "origin: approved").replace(/^confirm: true$/m, "confirm: false"));
for (const id of a.zh_reviewed || []) edit(id, s => s.replace(/^zh_status: draft$/m, "zh_status: reviewed"));
console.log(`${n} change(s) applied. Now run: npm run build -- --strict`);
