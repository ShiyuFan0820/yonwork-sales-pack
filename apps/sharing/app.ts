// Sharing (deck builder). Step 5 of the build replaces this placeholder with the package-based
// builder; until the knowledge map (docs/knowledge-map.md) is approved there is nothing to build.
import { L } from "../../packages/ui/lang";
import type { PackApp } from "../shell/app";

export default function createSharing(): PackApp {
  let root: HTMLElement;
  let legacy = false;
  const render = () => {
    root.innerHTML = `<div class="wrap page">
      <div class="eyebrow">${L("Sharing", "分享")}</div>
      <h1 class="h-title">${L("Sharing deck builder", "分享演示文稿生成器")}</h1>
      <p class="sub">${L("Coming in build step 5, after the owner approves the knowledge map (docs/knowledge-map.md).", "将在第 5 步上线，需先由负责人确认知识点地图（docs/knowledge-map.md）。")}</p>
      ${legacy ? `<p class="sub">${L("This link came from the old deck builder. Its selection will open here once the builder is in place.", "此链接来自旧版演示文稿生成器，生成器上线后将在此打开相同的选择。")}</p>` : ""}
    </div>`;
  };
  return {
    mount(el) { root = el; render(); },
    show(r) { legacy = r.query.has("v"); render(); },
    lang: () => render(),
  };
}
