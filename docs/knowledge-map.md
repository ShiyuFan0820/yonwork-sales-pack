# Sharing deck · knowledge map (draft for the owner, Q6 + Q8)

> Status: **structure approved by the owner on 30 Nov 2026 (Q6).** All 42 new or ⚑ slides approved by the owner
> in Review on 30 Nov 2026 (Q8): `origin: approved`, `confirm: false`; each module keeps its `claim:` line as the record.
> Chinese text stays `zh_status: draft` until reviewed.
>
> Built as mapped, with four small implementation changes:
> - **T4:** the data-layer slide keeps its approved text (now a layer stack); the **MCP** mention moved to T4d
>   (`private-data-layer`, already ⚑), so T4 stays exportable.
> - **qa** layout = the existing `faq` layout (same look); FAQ sets are `faq` (shared, unchanged) + `faq-management`,
>   `faq-technical`, `faq-finance` (new questions only, no repeats of the shared set).
> - **M7d cost categories** use the checklist layout with two groups (one-off / running); **soft benefits** use
>   `cards-5`, which now sizes its grid to the number of cards.
> - Cover titles per package are in `apps/sharing/site.yaml` (Technical reuses the old approved stage 3 title;
>   Management and Finance titles are new; please check them). A combined deck takes the first package's title.

How to read the tables:

- **Depth**: `core` is always in the deck (1 slide). `detail` is added by the **Detailed** switch.
  `appx` sits after the thank-you slide and is reached with `O`.
- **Source**: an existing module id from the old deck builder (`apps/sharing/content/modules/`), `raw:` a source
  deck (reference only, client details stripped), `fact:` an entry in `facts.yaml`, or **NEW** (written for the pack).
- ⚑ = **a claim about the product** (Q8). The module is written with `confirm: true`, shows a **Draft** badge,
  and can't be exported until you tick it in the Review view.
- Every slide works for any client: no case names, industries, client examples or scenario walkthroughs.
  Where an example is needed it uses a generic object ("a supplier invoice", "a sales order") or "Acme Trading".
  The proof is the Cases library (QR on the last slide). No prices (that's Quotation), no invented figures.

---

## 1. The packages at a glance

| Package | 中文 | Leaves knowing… | Overview (core) | Detailed (core + detail) | Appendix |
|---|---|---|---|---|---|
| **Management** | 管理层 | Where AI creates value, how to measure it, how to start with low risk | 7 shared + 9 = **16 slides · ~29 min** | + 12 = **28 slides · ~53 min** | 4 |
| **Technical** | 技术 | How it's built, where it runs, why it's safe | 7 shared + 11 = **18 slides · ~33 min** | + 10 = **28 slides · ~53 min** | 4 |
| **Finance** | 财务 | Why the numbers can be trusted | 7 shared + 10 = **17 slides · ~31 min** | + 5 = **22 slides · ~41 min** | 3 |
| Management + Finance (CFO meeting) | | | **26 slides · ~49 min** | **39 slides · ~75 min** | 6 |

Minutes: 2 per content slide, 1 for agenda/thank-you, 0.5 for the cover (estimates; the time bar uses each module's own `minutes`).
The CFO combination is long in Detailed: we'd suggest Overview + a few detail slides ticked by hand.

---

## 2. Deck skeleton

Every deck = **shared opening** → the package's sections in the global section order (§2.1) → **shared closing**.

### 2.1 Global sections (agenda rows; combined packages are sorted by this order)

| # | Section id | EN | 中文 | Used by |
|---|---|---|---|---|
| 1 | `basics` | What an AI agent is | AI 智能体是什么 | shared |
| 2 | `value` | Where the value is | 价值在哪里 | Management |
| 3 | `build` | How it's built | 如何搭建 | Technical |
| 4 | `numbers` | Numbers you can trust | 值得信赖的数字 | Finance |
| 5 | `control` | Control and governance | 管控与治理 | Management, Finance |
| 6 | `run` | Where it runs, and why it's safe | 部署在哪里，为何安全 | Technical |
| 7 | `measure` | Measuring it | 如何衡量 | Management |
| 8 | `start` | How to start | 如何开始 | shared |

### 2.2 Merge rules for combined packages

1. Union of the packages' knowledge points, **one copy per module id**, placed in its section by the global order.
2. Within a section, the first package selected sets the order; points from the second follow.
3. A module that is `core` in one package and `detail` in another becomes **core** (the shallowest depth wins).
4. Topic rows in the builder show where each one came from: `M`, `T`, `F` chips.
5. Shared opening and closing appear once.

### 2.3 Shared core (opens and closes every package)

| # | Slide | Depth | One-line message | Layout | Source |
|---|---|---|---|---|---|
| S1 | Cover | core | Title from the package; "Prepared by Yonyou Singapore" when the client name is blank (Q7) | `cover` | `cover` (reworked) |
| S2 | Agenda | core | The sections of this deck, with minutes | `agenda` | `agenda` |
| S3 | From chat to agent | core | A chatbot answers. An agent does the work, in your systems, within your permissions. | `compare-2` | `chat-vs-agent` (approved) |
| S3d | Five words you'll hear today | detail | Model, agent, workflow, local vs cloud, data layer, in plain words | `cards-5` | `glossary` (approved) |
| S4 | AI suggests, rules calculate, people decide | core | The model reads and proposes; your rules do the maths; your team approves | `principle-3` | `ai-rules-people` |
| S5 | Three promises | core | No snooping · nothing changes without your yes · every step recorded | `cards-3` | `trust-promises` |
| S5d | It asks before it acts | detail | The approval gates on a generic document, and what happens on a "no" | `gates-anim` | `approval-gates` |
| S6 | Start with one task | core | Pick one task → set expectations → trial on real data → make it official → grow | `steps-5` | `start-small` |
| S6d | What a pilot needs | detail | What we ask you for, and what we look at | `compare-2` | `what-a-pilot-needs` |
| S7 | Thank you | core | QR to the Cases library (+ the cost QR, see Q4) | `thanks` | `thank-you` |
| Sa | Good questions | appx | The questions clients ask most, short answers | `qa` | `faq` (split by package, §6) |

---

## 3. Management · 管理层

*Leaves knowing where AI creates value, how to measure it, and how to start with low risk.*

| KP | Knowledge point | Depth | Slide message | Layout | Source | Flags |
|---|---|---|---|---|---|---|
| **M1** | **Where the value comes from** · section `value` | core | Five places value shows up: time back, fewer errors, faster cycles, fresher information for decisions, growth without extra headcount | **value-tree** | NEW (from `raw:` event deck "quality time, returned" idea) | |
| | | detail | Before / after on one generic task ("a supplier invoice"): retyping and chasing → checking and deciding. No times or percentages | **before-after** | NEW | |
| | | appx | Ask your ERP in plain language: four generic questions, answered by role | `questions` | `ask-your-data` | ⚑ |
| **M2** | **The AI maturity ladder** · `value` | core | Almost everyone has tried AI; very few use it daily. Four levels: trying → a plan → in production → AI-native | `stats-ladder` | `maturity-ladder` + `fact:stats.ai_adoption`, `fact:stats.ai_high_performers` | review_by 2026-12-31 (§7) |
| | | detail | Why so few reach level 3: AI on its own drifts, half-listens, forgets, varies, won't explain | `cards-5` | `red-flags` | |
| **M3** | **Avatar → employee → team: how value compounds** · `value` | core | Works as you → gets its own badge → works with others; each step reuses what the last one built | `steps-3` | `avatar-employee-team` (examples kept generic) | |
| | | detail | Three kinds of help: it asks first · it does the chores · it looks out for you | `cards-3-numbered` | `three-patterns` | |
| | | detail | From X + AI to AI + X: one AI across your software instead of an AI in every app | `hub-compare` | `x-ai-to-ai-x` | |
| **M4** | **Control at a glance** · `control` | core | What a manager can see and switch: who approves what, what is logged, what is off-limits, how to pause it | **checklist** | NEW | ⚑ |
| **M5** | **Build once, reuse** · `control` | core | The data layer is an asset: the first workflow builds it, every later one reuses it. Later workflows shown as generic slots, no named scenarios | `foundation` | `build-once` (example workflows removed) | |
| | | detail | Nothing is magic: raw data → business objects → access rules → workflows | **layer-stack** | `data-layer` | |
| **M6** | **People and adoption** · `control` | core | Who owns it (a business owner, an exception reviewer, an IT contact) and what changes for staff (less retyping and chasing, more checking and deciding) | `compare-2` | NEW | |
| | | detail | A working day before / after for the person who owns the task | **before-after** | NEW | |
| **M7** | **How to measure ROI** · `measure` | core | The method as blocks, no numbers filled in: **baseline** (volume × time per item × cost per hour) → **after** (time left + exceptions) → **running vs one-off cost** → **payback** | **roi-board** | NEW | |
| | | detail | Cost categories: one-off (build, hardware or starting AI units, data preparation, staff time in the pilot) vs running (licences, AI usage, maintenance, an internal owner). Names only, no prices | **checklist** | NEW | ⚑ (categories match Quotation) |
| | | detail | The benefits that don't fit the formula: fewer errors reaching customers, faster answers, audit-ready records, staff on better work | `cards-5` → **cards** | NEW | |
| | | appx | A blank ROI worksheet to fill in together (empty cells, units only) | `table` | NEW | |
| **M8** | **Choosing the first task** · `measure` | core | Value × feasibility: start where both are high; plan next; quick wins; park | **matrix** | NEW | |
| | | detail | The signs of a good first task: frequent, repetitive, rule-based, measurable, data already in the ERP | `self-check` | `self-check` (reworded as signs) | |
| **M9** | **What success looks like in a pilot** · `start` | core | Success criteria agreed before the build: the test set, the accuracy target per field, time per item, exception rate, who signs off | **checklist** | NEW (pairs with shared S6d) | ⚑ |
| | | appx | FAQ for management: replace staff? cost? how long? | `qa` | `faq` (management items) | |

Count: core 9 · detail 9 (+ 3 shared) · appendix 3 (+ shared FAQ).

---

## 4. Technical · 技术

*Leaves knowing how it's built, where it runs, and why it's safe.*

| KP | Knowledge point | Depth | Slide message | Layout | Source | Flags |
|---|---|---|---|---|---|---|
| **T1** | **Agent = Model + Harness** · `build` | core | The equation: the model is the engine everyone can buy; the harness makes it trustworthy | **equation** | `model-harness` (heading, engine card) | |
| | | detail | What the harness fixes: listens and remembers · respects boundaries · no secrets · follows house rules | `engine-4` | `model-harness` (cards) | |
| **T2** | **Prompt → Context → Harness engineering** · `build` | core | How the field moved: how to ask it → what to tell it about your business → how to manage it so it can be trusted with real work | `steps-3` → **timeline** | `model-harness` (strip) + `raw:` event deck | |
| | | detail | The failure modes the harness is built against (shared with M2 detail) | `cards-5` | `red-flags` | |
| **T3** | **Inside the harness** · `build` | core | Five layers: tools · context and memory · skills and workflows · guardrails · logging | **layer-stack** | NEW | ⚑ |
| | | detail | One request through the harness: goal → plan → tool call → guardrail check → result → log | **flow-checkpoints** | NEW | ⚑ |
| **T4** | **The data layer** · `build` | core | Raw data → business objects (ontology) → role-based data API / MCP → workflows | **layer-stack** | `data-layer` | ⚑ (MCP) |
| | | detail | The reference architecture: sync engine, ontology layer, role-based data API, admin portal; ERP stays the system of record | `architecture` | `private-data-layer` (made generic: "a server on your network") | ⚑ |
| | | appx | Synced or static: the question that shapes each data source | `compare-2` | `synced-or-static` | |
| **T5** | **Read paths vs write paths** · `build` | core | Reading: role-based, read-only. Writing: a draft through the ERP's own interface, checked by rules, approved by a person, logged | `compare-2` | NEW | ⚑ |
| **T6** | **Deployment options** · `run` | core | Fully local / hybrid / cloud, and what leaves your network in each | `options-3` | `deployment-options` | |
| | | detail | The boundary: draw the network line first, then what stays inside and what crosses it, per option | **boundary** | NEW (from `raw:local-vs-cloud.pdf`) | ⚑ |
| **T7** | **AI Box vs cloud model** · `run` | core | Same workflows, two engines: strengths and trade-offs | `compare-2-proscons` | `box-vs-cloud-tradeoffs` + `fact:product.*` | review_by 2027-01/02 |
| | | appx | Two channels, one set of rules (cloud assistant vs local AI) | `table` | `two-channels` | ⚑ |
| **T8** | **Data handling by the model provider** · `run` | core | Where data is processed and stored, training, retention, per option | `table` | `data-handling` + `fact:policy.*` | review_by 2027-01-31 |
| **T9** | **Security by design** · `run` | core | Deny by default · least privilege · role-based access · secrets protected · no open ports · two channels, one gate | `cards-6` | `security-by-design` (+ least privilege, two channels) | ⚑ |
| | | detail | Permission matrix (illustrative): generic roles × document types × read / draft / approve | **permission-matrix** | NEW | ⚑ |
| **T10** | **Reliability** · `run` | core | Test cases agreed before the build · regression checks on every change · monitoring · versioning · fallback to a person | **checklist** | NEW | ⚑ |
| | | detail | From change to release: test set → regression run → sign-off → release → monitor → roll back if needed | **flow-checkpoints** | NEW | ⚑ |
| **T11** | **Operations** · `run` | core | Upgrades, model changes and what maintenance covers (wording taken from the Terms, without prices) | **checklist** | NEW (Terms §5–6 wording) | ⚑ |
| | | appx | FAQ for IT: which model? training on our data? connectors? if the server fails? | `qa` | `faq` (technical items) + `private-data-layer` footnote | |

Count: core 11 · detail 7 (+ 3 shared) · appendix 3 (+ shared FAQ).

---

## 5. Finance · 财务

*Leaves knowing why the numbers can be trusted.*

| KP | Knowledge point | Depth | Slide message | Layout | Source | Flags |
|---|---|---|---|---|---|---|
| **F1** | **Why AI alone can't be trusted with numbers** · `numbers` | core | It guesses, drifts and can't explain itself: fine for an email, not for the accounts. One cent can't be wrong | `cards-5` | `red-flags` (finance band) | |
| **F2** | **Numbers are calculated by rules and the ERP, never by the model** · `numbers` | core | The model reads and proposes fields; tax, totals, rates and rounding come from your rules and the ERP | **equation** (read + rules = number) | NEW (builds on `ai-rules-people`) | ⚑ |
| | | detail | One generic supplier invoice: what the model reads, what the rules calculate, what the ERP holds | **flow-checkpoints** | NEW | ⚑ |
| **F3** | **One source of truth** · `numbers` | core | Data is read from the ERP, not retyped; synced data stays current, static data is maintained in one place | `compare-2` | NEW + `synced-or-static` | |
| **F4** | **Checks before anything is saved** · `control` | core | Validation against master data · totals and cross-checks · duplicates · tolerances | **checklist** | NEW | ⚑ |
| | | detail | Where each check sits on the way from document to draft | **flow-checkpoints** | NEW | ⚑ |
| **F5** | **Exceptions go to a person, not into the books** · `control` | core | Passes every check → draft for approval. Fails one → exception queue, with the reason | **flow-checkpoints** (branch) | NEW | ⚑ |
| **F6** | **Approval gates: nothing posts without a yes** · `control` | core | Shared S5d becomes core here | `gates-anim` | `approval-gates` | |
| **F7** | **Audit trail** · `control` | core | One document traced from source to posting: received → read → checked → drafted → approved by → posted | **audit-timeline** | NEW | ⚑ |
| **F8** | **Permissions and segregation of duties** · `control` | core | The agent prepares, people approve; it never approves its own work; it sees only what its role allows | **permission-matrix** | NEW | ⚑ |
| **F9** | **Month-end and internal controls** · `control` | core | Where it fits in the close; your approval limits, chart of accounts and controls stay as they are | **flow-checkpoints** | NEW | ⚑ |
| | | detail | What changes for the finance team at month-end: matching and chasing during the month, exceptions only at the close | **before-after** | NEW | |
| **F10** | **How accuracy is proven in a pilot** · `start` | core | Sample documents and expected results agreed before the build → run → compare field by field → report accuracy and exceptions → decide | `steps-5` | NEW | ⚑ |
| | | detail | What a pilot needs (shared S6d) | `compare-2` | `what-a-pilot-needs` | |
| | | appx | Audit and evidence: what an auditor can see and export | **audit-timeline** | NEW | ⚑ |
| | | appx | FAQ for finance: training on our data? mistakes? who is accountable? | `qa` | `faq` (finance items) | |

Count: core 10 · detail 3 (+ S3d, S6d shared; S5d is core here as F6) · appendix 2 (+ shared FAQ).

---

## 6. What happens to the old deck-builder modules

| Module | Decision |
|---|---|
| `cover`, `agenda`, `thank-you` | Kept, reworked for the optional client name (Q7) |
| `chat-vs-agent`, `glossary`, `ai-rules-people`, `trust-promises`, `approval-gates`, `start-small`, `what-a-pilot-needs` | Shared core |
| `maturity-ladder`, `red-flags`, `avatar-employee-team`, `three-patterns`, `x-ai-to-ai-x`, `build-once`, `data-layer`, `self-check`, `ask-your-data` | Management (and Technical for `red-flags`, `data-layer`) |
| `model-harness` | Split: equation (core) + harness cards (detail) + the engineering timeline |
| `deployment-options`, `box-vs-cloud-tradeoffs`, `data-handling`, `security-by-design`, `private-data-layer`, `two-channels`, `synced-or-static` | Technical (`synced-or-static` also Finance) |
| `faq` | Split into a shared set + one set per package |
| `build-once` example workflows ("Quoted vs actual", "Price alerts") | **Removed**: they read as scenarios. Replaced by generic "next workflow" slots |
| `private-data-layer` "One server in your office" | Reworded as a reference architecture; every component ⚑ |
| `house-rules` / `statement` | Already removed by the owner (23 Nov); not used |
| Stages 1–3 and the "IT in the room" toggle | **Replaced** by packages + depth. Old builder links still open; they map to the closest package (stage 1–2 → Management, stage 3 → Technical, IT on → Technical) |

---

## 7. Layouts

Every layout gets an HTML renderer and a native editable PPTX renderer from one data shape (PPTX first, §5.5.4),
and the motion in brief §6.

| Layout | New? | Used by | PPTX build (native shapes) | Motion |
|---|---|---|---|---|
| **equation** | NEW | T1, F2 | 2–3 rounded boxes + "=" / "+" text | parts slide together and join |
| **layer-stack** | NEW | T3, T4, M5d | stacked rectangles, label + one line each | builds from the bottom |
| **flow-checkpoints** | NEW | T3d, T10d, F2d, F4d, F5, F9 | boxes + connectors; diamonds for checks; one branch max | connector draws, checkpoints light up in order |
| **before-after** | NEW | M1d, M6d, F9d | two columns, shared row labels | "after" column slides in |
| **value-tree** | NEW | M1 | root box + 5 leaves, elbow connectors | branches draw out from the root |
| **roi-board** | NEW | M7 | labelled blocks with × − ÷ operators, no numbers | blocks drop in left to right |
| **boundary** | NEW | T6d | dashed network rectangle, boxes inside/outside, arrows crossing | network line draws first |
| **permission-matrix** | NEW | T9d, F8 | native PPTX table, ✓ / – / "draft" marks | rows reveal top to bottom |
| **audit-timeline** | NEW | F7, F10a | line + 6 dots + labels above/below | line draws left to right, dots pop |
| **matrix** (2×2) | NEW | M8 | 4 rectangles + 2 axis arrows | quadrants fade in, "start here" last |
| **checklist** | NEW | M4, M7d, M9, T10, T11, F4 | ticks + text rows | ticks in, staggered |
| **qa** | from `faq` | all FAQ | 2-column Q/A | rows reveal |
| **timeline** | NEW (or `steps-3`) | T2 | 3 milestones on a line | line draws, milestones pop |
| reused | — | `cover` `agenda` `thanks` `compare-2` `compare-2-proscons` `cards-3` `cards-3-numbered` `cards-5` `cards-6` `steps-3` `steps-5` `options-3` `table` `stats-ladder` `gates-anim` `engine-4` `hub-compare` `foundation` `architecture` `self-check` `principle-3` `questions` | as today, restyled to the tokens | brief §6 list |

Dropped layouts: `statement`, `cards-4-steps` (its one module moves to `layer-stack`).

---

## 8. Facts used and their review dates

| Fact | Used on | review_by | Note |
|---|---|---|---|
| `stats.ai_adoption` (88%), `stats.ai_high_performers` (~6%) | M2 | **2026-12-31 (next month)** | Needs a re-check before December decks; the build will warn from 1 Jan |
| `product.local_model`, `product.box_hardware`, `product.box_concurrency`, `product.cloud_models` | T7 | 2027-01-31 / 2027-02-28 | |
| `policy.cloud_training`, `policy.cloud_retention`, `policy.cloud_region` | T8 | 2027-01-31 | |
| `links.scenarios_url` | S7 QR | — | Cases library (public site) |
| `links.estimator_url` | S7 QR | — | Q4: stays the public estimator |

No new facts are needed: every NEW slide is a method or a mechanism, never a figure.

---

## 9. For the owner to decide

**Q6 · structure.** Approve the packages, sections, knowledge points and depths above, or mark changes.

**Q8 · product claims (⚑).** Each line is one claim. Tick the ones that match what YonWork does today;
strike or correct the rest. Unticked ones stay Draft and can't be exported.

- [ ] M4 · A manager can see who approves what, what is logged, what is off-limits, and can **pause** a workflow
- [ ] M7d · The cost categories match how Quotation prices (licences, AI Box or AI units, workflow build, agents, maintenance)
- [ ] M9 · Success criteria (test set, per-field accuracy target, time per item, exception rate) are agreed before the build
- [ ] M1a · Staff can ask the ERP in plain language, answered only from data their role allows
- [ ] T3 · The harness has five layers: tools, context and memory, skills and workflows, guardrails, logging
- [ ] T3d · Every tool call passes a guardrail check and is logged
- [ ] T4 · The data layer exposes a role-based data API, and **MCP** is offered as an access method
- [ ] T4d · Reference architecture: sync engine (read-only ERP copy), ontology layer, role-based data API, admin portal
- [ ] T5 · Writes go to the ERP as **drafts** through the ERP's own interface; reads are read-only
- [ ] T6d · What crosses the network line in each option (local: nothing; hybrid: the document or text taken from it; cloud: documents and the business data read)
- [ ] T7a · Two channels (cloud assistant, local AI) share one set of permissions
- [ ] T9 · Deny by default, least privilege, role-based access, hashed secrets with expiry and instant revoke, no open inbound ports (outbound tunnel only), admin portal on the office network only
- [ ] T9d · Roles can be limited to read / draft / approve per document type
- [ ] T10 · Regression checks run on every change; workflows are versioned; there is monitoring and a fallback to a person
- [ ] T11 · What maintenance covers, as written in the Terms §5 (no prices on the slide)
- [ ] F2 · Tax, totals, rates and rounding are always calculated by rules / the ERP, never by the model
- [ ] F4 · Checks before saving: master-data validation, totals and cross-checks, duplicate detection, tolerances
- [ ] F5 · A failed check sends the item to an exception queue with the reason, and nothing is saved
- [ ] F7 · The audit trail links every step back to the source document, including who approved
- [ ] F8 · The agent can never approve its own draft (maker–checker)
- [ ] F9 · Approval limits, chart of accounts and existing controls are unchanged
- [ ] F10 · Pilot accuracy is measured field by field against agreed expected results
- [ ] F10a · An auditor can see and export the trail

**Glossary additions** (EN → 中文, for the deck builder's §5.4 list; ? = please confirm):
ROI → 投资回报（ROI） · baseline → 基线 · payback → 回收期 · one-off / running cost → 一次性 / 持续费用 ·
exception queue → 例外队列 · tolerance → 容差 · segregation of duties → 职责分离 · maker–checker → 制单与审核分离 ? ·
regression check → 回归测试 · guardrail → 护栏 ? · MCP (keep English) · harness layers keep "Harness" in English.

**Old links.** Map old stage links to packages as in §6 (stage 1–2 → Management, 3 → Technical)? Default: yes.
