# CLAUDE.md · Sharing (inside the YonWork Sales Pack)

This folder was the YonWork Deck Builder (imported with history). It is now the **Sharing** tool of the Sales Pack.
`HANDOFF.md` and `README.md` here describe the original stand-alone builder: read them for background and its rules,
but the build, scripts and structure below replace theirs. The pack's brief and `docs/knowledge-map.md` win where they differ.

- Content: `site.yaml` (sections, shared core, **packages**, deck labels), `content/modules/<section>/<id>.yaml`,
  `content/facts.yaml`. Packages and knowledge points live only there: adding a package needs no code.
- Layouts: `layouts/<name>.html.js` + `layouts/<name>.pptx.js` (plain JS on the global `YW`, one data shape, native
  editable PPTX shapes). Deck runtime: `runtime/deck.ts`, `runtime/motion.ts`, `runtime/scenes.ts`, `runtime/deck.css`.
- Builder UI: `app.ts` (packages → depth → optional client → topics → preview/export), `model.ts`, `review.ts`.
- Rules that still apply: no client data, no prices, no cases or industries in a deck, no invented figures, EN/ZH with
  the same shape (`zh_status: draft`), facts with review dates, `origin: proposed` and `confirm: true` modules never
  export, nothing in an exported deck points into the internal pack, no network requests.
- Checks (pack root): `npm run build -- --strict`, `npm run test:sharing`, `npm run check:pptx`, `npm run shots:deck`.
