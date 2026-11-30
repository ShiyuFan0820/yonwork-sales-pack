# Integration notes · proposals for the other repos

The Sales Pack never edits `yonyou-ai-cases` (a pinned, read-only submodule here), `yonwork-estimator` or
`yonwork-deck-builder`. Anything that would need a change there is written up below for the owner to apply in that repo.
Nothing here has been done.

## 1. Case library (`yonyou-ai-cases`)

| # | Proposal | Why |
|---|---|---|
| L1 | Self-host Rubik and Manrope (Latin `woff2`, OFL) instead of loading them from Google Fonts. The pack's copies and licences are in `packages/tokens/fonts/`. | The library makes a third-party request on every page view. The pack doesn't, so the two look the same only when Google Fonts loads. |
| L2 | Decide on the 5 estimator-only workflows (`ana-document-query`, `ana-month-end-analysis`, `fin-contract-gross-profit`, `fin-month-end-invoice`, `fin-p2p-vendor-invoice`, Q5). If they become library cases, delete their `estimator_only` blocks from `apps/quote/pricing.yaml`; the prices stay. | Their text lives in the pack until then, so it can drift from the library. |
| L3 | Check the case `fin-invoice-pdf-export`. The old estimator priced this id as "Batch Upload & Generate to System"; the library titles it "Invoice PDF Export & Upload". Quotation now shows the library's title with the old price (marked `confirm:` in `pricing.yaml`). | One of the two names, or the price's id, is wrong. |
| L4 | Optional: a `public_url` per demo file (or a stable demo index) so the pack doesn't need to know the library's folder layout (`videos/<id>/…`, `#/video/<id>`). | Play Demo links are built from that layout today; a move would break them silently (the build checks the files exist, not the URLs). |

## 2. Old estimator and deck builder

Default (Q3): both stay live and untouched. If the owner wants to point people to the pack later, the smallest change is
one line under each tool's title: *"This tool now lives in the YonWork Sales Pack (internal)."* Only once Q1 (hosting
and access) is settled, because the pack's address isn't known yet.

The deck's thank-you slide keeps its **"What it would cost"** QR on the public estimator (Q4), and the Excel quote's
Terms clause cites the public estimator's Terms page (`pack.yaml` → `quote.terms_url`). Both go to clients, so neither
can point into the internal pack. If the old estimator is ever retired, these two need a new public address first.

## 3. Links in and out of the pack

| From | To | How |
|---|---|---|
| Old deck-builder links `#/b?v=1&…` | `#/sharing` | Same topics, mapped to packages (stage 1–2 → Management, 3 → Technical, IT on → Technical; any package that holds a linked topic is added). Topics that are now drafts stay off until approved. |
| Cases → Play Demo | library public site | `pack.yaml` → `cases.public_url`, new tab |
| Exported decks | library public site + public estimator | `apps/sharing/content/facts.yaml` → `links` |

The older note for the deck builder's place in the AI Sales Kit is `apps/sharing/docs/integration.md` (superseded by
the pack's own top bar).

## 4. AI Sales Kit (Demo tab)

| # | Note | Why |
|---|---|---|
| K1 | **Q9:** no repo was given, so the Demo tab was imported once from the kit's single-file build (`20261120_AI销售资料包.html`) with `scripts/import_kit.mjs`. The YAML in `apps/demo/content/` is now the source. If the kit's `build.py` / `data/*.js` live in a repo, it can become a read-only submodule and the import can run at build time instead. | One source for the playbooks. |
| K2 | **Q10, price conflict:** the kit's Pricing page says **SGD 1,800 = 20,000 AU**; the estimator prices **S$300 per 20,000 AU**. The kit's pricing was not carried; Quotation stays the only price source. One of the two needs correcting. | Two prices for the same AU pack. |
| K3 | The kit's Case library table lists case statuses that the public library hides; its "has playbook" link now lives in Cases as a **Playbook** badge. The kit's Pitch page (a placeholder) is replaced by Sharing. | Nothing lost from the kit except the duplicated pages. |
