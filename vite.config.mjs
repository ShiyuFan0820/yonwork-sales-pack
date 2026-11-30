import { defineConfig } from "vite";
import { collect, tokensCss } from "./scripts/lib/data.mjs";

/** virtual:pack → all build-time data (library cases, pricing, pack.yaml) as one JSON module.
 *  virtual:tokens.css → CSS variables generated from packages/tokens/tokens.json. */
function packData() {
  let cache = null;
  const get = () => (cache ||= collect());
  return {
    name: "pack-data",
    resolveId(id) { if (id === "virtual:pack" || id === "virtual:tokens.css") return "\0" + id; },
    load(id) {
      if (id === "\0virtual:pack") {
        const r = get();
        r.watch.forEach(f => this.addWatchFile(f));
        if (r.errors.length) this.error("Build data has errors:\n" + r.errors.join("\n"));
        return `export default ${JSON.stringify(r.data)};`;
      }
      if (id === "\0virtual:tokens.css") return tokensCss(get().tokens);
    },
    handleHotUpdate({ file, server }) {
      if (/\.(ya?ml|json)$/.test(file)) { cache = null; server.ws.send({ type: "full-reload" }); }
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
