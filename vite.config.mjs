import { defineConfig } from "vite";
import { collect, tokensCss } from "./scripts/lib/data.mjs";
import { deckAssets } from "./scripts/lib/deck-assets.mjs";

/** virtual:pack → all build-time data (library cases, pricing, pack.yaml) as one JSON module.
 *  virtual:sharing → the Sharing deck content (site.yaml, modules, facts), loaded only by the Sharing tool.
 *  virtual:deck-assets → what each exported HTML deck inlines (CSS + fonts, compiled runtime, logo) + the token JSON.
 *  virtual:tokens.css → CSS variables generated from packages/tokens/tokens.json. */
function packData() {
  let cache = null;
  const get = () => (cache ||= collect());
  return {
    name: "pack-data",
    resolveId(id) { if (["virtual:pack", "virtual:tokens.css", "virtual:sharing", "virtual:deck-assets", "virtual:demo"].includes(id)) return "\0" + id; },
    async load(id) {
      if (id === "\0virtual:sharing") {
        const r = get();
        r.watch.forEach(f => this.addWatchFile(f));
        if (r.errors.length) this.error("Build data has errors:\n" + r.errors.join("\n"));
        return `export default ${JSON.stringify(r.sharing)};`;
      }
      if (id === "\0virtual:demo") {
        const r = get();
        r.watch.forEach(f => this.addWatchFile(f));
        if (r.errors.length) this.error("Build data has errors:\n" + r.errors.join("\n"));
        return `export default ${JSON.stringify(r.demo)};`;
      }
      if (id === "\0virtual:deck-assets") {
        const a = await deckAssets(process.cwd(), get().tokens);
        a.watch.forEach(f => this.addWatchFile(f));
        return `export default ${JSON.stringify({ css: a.css, js: a.js, logo: a.logo, tokens: get().tokens })};`;
      }
      if (id === "\0virtual:pack") {
        const r = get();
        r.watch.forEach(f => this.addWatchFile(f));
        if (r.errors.length) this.error("Build data has errors:\n" + r.errors.join("\n"));
        return `export default ${JSON.stringify(r.data)};`;
      }
      if (id === "\0virtual:tokens.css") return tokensCss(get().tokens);
    },
    handleHotUpdate({ file, server }) {
      if (/\.(ya?ml|json)$/.test(file) || /apps\/sharing\/runtime\//.test(file)) {
        cache = null;
        for (const id of ["\0virtual:pack", "\0virtual:sharing", "\0virtual:deck-assets", "\0virtual:demo"]) { const m = server.moduleGraph.getModuleById(id); if (m) server.moduleGraph.invalidateModule(m); }
        server.ws.send({ type: "full-reload" });
      }
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [packData()],
  build: { outDir: "dist", emptyOutDir: true, assetsInlineLimit: 0, target: "es2020", reportCompressedSize: false },
  server: { port: 5178, strictPort: true },
  preview: { port: 5179, strictPort: true },
});
