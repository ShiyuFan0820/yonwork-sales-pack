#!/usr/bin/env node
// npm run sync:cases — move the case-library submodule to the library's latest main, then rebuild strictly.
// If the strict build fails, the submodule goes back to the commit it was pinned at (nothing to commit).
// Never commits inside the submodule: library changes are proposals in docs/integration.md.
import { execFileSync, spawnSync } from "node:child_process";
import { ROOT, loadPack } from "./lib/data.mjs";

const sub = loadPack().cases.source;
const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim();
const before = git("rev-parse", `HEAD:${sub}`);
git("submodule", "update", "--init", "--remote", "--", sub);
const after = git("-C", sub, "rev-parse", "HEAD");
if (after === before) { console.log(`cases    already at the library's latest main (${after.slice(0, 7)})`); process.exit(0); }
console.log(`cases    ${before.slice(0, 7)} → ${after.slice(0, 7)}; building with --strict`);
const b = spawnSync("node", ["scripts/build.mjs", "--strict"], { cwd: ROOT, stdio: "inherit" });
if (b.status !== 0) {
  git("submodule", "update", "--", sub);   // back to the pinned commit
  console.log(`cases    build failed: stayed at ${before.slice(0, 7)}`);
  process.exit(1);
}
console.log(`cases    ok. Commit the new pin with: git add ${sub} && git commit -m "Sync cases to ${after.slice(0, 7)}"`);
