# YonWork Sales Pack · YonWork 销售资料包

Internal site for Yonyou Singapore salespeople: four tools behind one top bar, in English and 中文.

| Tool | What it's for |
|---|---|
| **Quotation · 报价** | Estimate the price and send the Excel quote |
| **Sharing · 分享** | Build the client's sharing deck as PowerPoint or HTML |
| **Cases · 案例** | Browse AI use cases by area, with flows and demos |
| **Demo · 演示** | Sign in, learn YonWork, run a playbook live |

![Home](docs/img/home.png)

`L` switches the language anywhere; the choice stays when you move between tools. On the home page, `1`–`4` open the tools.

---

## For salespeople

### Quotation

![Quotation](docs/img/quotation.png)

Pick the ERP (YonSuite / YonBIP / NC Cloud), the number of users, where the AI runs (AI Box or cloud AI units) and the
workflows. The total updates as you go. **Export Excel** gives the client-ready quote. FAQ and Terms are the two
tabs at the top. Workflows marked *Not priced yet* can't be selected; ask the owner for a price.

### Sharing

![Sharing](docs/img/sharing.png)

1. **Who's in the room:** pick a package (Management, Technical, Finance), or two of them for a mixed meeting.
2. **Depth:** *Overview* = core slides; *Detailed* adds the how-it-works slides.
3. **Client name** is optional. Left blank, the deck says "Prepared by Yonyou Singapore" and can go to anyone.
   Nothing you type leaves your browser.
   Under the cards, "This deck" shows how many slides are the package's own topics; below half, the cover falls back
   to a neutral title and an amber note says why.
4. **Topics:** untick, reorder (drag, or ↑ ↓ on hover; ⋯ on touch) or move slides to the appendix. The letters M / T / F show which
   package a slide comes from; the time bar shows the speaking time.
5. **Preview and export:** a strip of every slide (click to jump) and **Larger preview**. PowerPoint (editable), a
   single HTML file (works offline), **Present now** (opens the deck in a new tab, nothing downloads), or a builder link.

![Export](docs/img/sharing-export.png)

In a deck: `← →` move · `O` overview (appendix at the end) · `F` full screen · `L` language · `H` hide the progress bar.
Decks carry no prices and no client cases: the last slide has QR codes to the public case library and the cost estimator.
Slides marked **Draft** or **To confirm** are waiting for the owner's review and are left out of exports.

### Cases

![Cases](docs/img/cases.png)

Pick an area, open a case for its description, pain points and flow. **Play Demo** opens the demo on the public case
library in a new tab. Cases with a **Playbook** badge have a **Run the demo →** button that opens the Demo tab.

### Demo (internal only)

Start with **Sign in to YonWork** and **Know YonWork**, then pick a playbook. Each playbook has the setup, the context
and pain to talk through, the demo data and where to check it, the prompts to copy (Copy copies the prompt only), the
expected results, measured AU and result screenshots. It names tenants, setup paths and a colleague's contact:
never share it with a client.

---

## For editors

Run it locally (Node 20, Python 3 for the checks):

```bash
npm install
```

```bash
npm run dev
```

| To change… | Edit | Notes |
|---|---|---|
| A case, its flow or its demo | the case library repo (`yonyou-ai-cases`), then `npm run sync:cases` | Never edit `sources/` here: it's a pinned, read-only copy. A daily workflow bumps it when the build passes. |
| A price | `apps/quote/pricing.yaml` (by case id) | The build fails on an unknown id and warns for a library case with no entry. Rates, FAQ and Terms are in `apps/quote/estimator.js` and must not change without the owner. |
| A deck slide's words | `apps/sharing/content/modules/<section>/<id>.yaml` | `slide:` (EN) and `zh:` must have the same shape. Changed Chinese is `zh_status: draft`. No prices, model names or % figures in modules. |
| A number, model name or policy on a slide | `apps/sharing/content/facts.yaml` | Each fact has a source and a `review_by` date; past it, the build warns and the builder shows "Check before use". |
| What a package contains, or a new package | `apps/sharing/site.yaml` → `packages:` | Entries are `[id, depth]` or `[id, depth, section]`; depth is `core`, `detail` or `appendix`. No code changes. |
| Approving slides | the builder's **Review** page (`#/sharing/review`) | Filter by package, section or state; tick items, a section or a package; download `approvals.yaml`. Apply it with `node scripts/apply-approvals.mjs approvals.yaml`. |
| A demo playbook | `apps/demo/content/playbooks/<case-id>.yaml` | Start from `docs/demo-playbook-template.yaml`. The id must be a library case. Screenshots go in `apps/demo/assets/<case-id>/`. Re-import from the kit with `node scripts/import_kit.mjs <kit.html>`. |
| Colours, fonts, motion timings | `packages/tokens/tokens.json` | Used by every tool, the HTML deck and the PowerPoint renderer. |
| Names on the home page and top bar | `pack.yaml` | Also holds `cases.public_url` (where Play Demo goes) and `quote.terms_url` (the public Terms cited in the Excel). |

The slide layouts live in `apps/sharing/layouts/` as pairs: `<name>.html.js` and `<name>.pptx.js` (native PowerPoint
shapes, one data shape). The knowledge behind the packages is `docs/knowledge-map.md`.

### Checks

Run these before anything goes live; all must pass:

| Command | What it checks |
|---|---|
| `npm run build -- --strict` | 0 errors, 0 warnings: library `build.py --strict`, prices, deck content lint (limits, EN/ZH shape, facts, no cases or industries in decks), denylist, no third-party requests |
| `npm run typecheck` | TypeScript |
| `npm run shots` | every page × EN/中文 × 1440 / 1024 / phone; fails on sideways scroll, UI text under 12 px, or outside requests |
| `npm run test:sharing` | the Sharing builder end to end (exports, links, old links, Review, language, motion recording) |
| `npm run shots:deck -- modules` / `-- decks` | every slide at its final state; fails on content leaving the slide, on a slide using under 70% of the stage height, or one without a visual |
| `npm run check:pptx` | every package × depth × language as PowerPoint: opens, fonts, overflow, LibreOffice render |
| `npm run check:quote` | Quotation totals and Excel match the old estimator to the cent |

Dev tools: Playwright's Chromium, a Python venv in `.venv` with `pyyaml`, `python-pptx` and `pymupdf`, and LibreOffice
(`soffice`) for the PowerPoint render.

### Privacy and honesty

No client names, people, contacts, document numbers or client figures anywhere in the repo (tests use "Acme Trading").
`raw/denylist.txt` is git-ignored and checked by the build. No analytics, no CDN, no third-party requests; fonts are
self-hosted. Nothing claims a case is live at a client unless the library says `delivered`. Exported decks never point
into this internal pack.

### Repo map

```
apps/shell     home, top bar, router          apps/quote    Quotation (from yonwork-estimator)
apps/sharing   Sharing (from the deck builder) apps/cases    Cases (reads the library)
apps/demo      Demo playbooks (from the kit)
packages/      tokens + shared UI              sources/      yonyou-ai-cases (git submodule, read-only)
scripts/       build, lint, checks             docs/         knowledge map, integration notes
```
