# DPDP NEXUS — Phase 3

**Evidence-driven website privacy intelligence · live crawl + clearly labelled research demo**

DPDP Nexus includes a Next.js frontend and a local Python/SQLite backend. The supported live flow crawls publicly reachable HTTP(S) pages on a submitted website, extracts text-based privacy signals, evaluates the project's DPDP research rules, stores a unique assessment, and exposes assessment history and evidence through the API.

**Important scope note:** the crawler reads server-returned HTML/text and same-origin links. It does not execute JavaScript, fully inspect browser cookies or network requests, or interact with consent banners. Findings are heuristic risk indicators—not legal advice or certification. Workspace areas without a corresponding backend endpoint intentionally remain demonstration content.

## Run locally

Requirements: Node.js 20+ (18.18+ minimum), npm, and Python 3.10+.

### 1. Start the backend

From the project root:

```bash
python backend/server.py
```

The API starts at `http://localhost:8000`. On startup it creates `backend/nexus_review2.sqlite3` and seeds the research catalogue. Useful checks:

- `GET http://localhost:8000/api/v1/health`
- `GET http://localhost:8000/api/v1/mode`

Configuration is read from environment variables (or copy `backend/.env.example` into your shell environment):

```dotenv
HOST=127.0.0.1
PORT=8000
NEXUS_MAX_PAGES=10
```

The crawler blocks private/loopback targets and only permits standard HTTP/HTTPS ports. Only scan public sites you are authorised to assess.

### 2. Configure and start the frontend

Copy `.env.example` to `.env.local` if you need to change the API address:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

In a second terminal, from the project root:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. On Windows PowerShell, if the `npm` script policy blocks `npm`, use `npm.cmd run dev`.

### 3. Run a live assessment

Open `/scan` or Workspace → Website Intelligence, enter a public website URL, and run the assessment. A successful run is stored in SQLite and opens the Review 2 assessment page. The assessment's provenance badge says **LIVE · PUBLIC CRAWL** only when its payload has `source=live_web_crawl`; the preloaded research result is labelled **DEMO · FIXED DATA**.

Supported live API routes:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Backend readiness |
| GET | `/api/v1/mode` | Live capability and scope |
| GET | `/api/v1/rules/requirements` | Requirement catalogue |
| POST | `/api/v1/review-2/assessments/run` | Create and persist a live assessment |
| GET | `/api/v1/review-2/assessments/latest` | Latest assessment (demo only if no run exists yet) |
| GET | `/api/v1/assessments/history?limit=20` | Persisted assessment history |
| GET | `/api/v1/assessments/{assessment_id}` | Stored assessment detail |
| GET | `/api/v1/evidence?assessment_id={assessment_id}` | Evidence for a single assessment |
| GET | `/api/v1/evidence` | Recent evidence records |

### 4. Checks

```bash
npm run typecheck
npm run lint
npm run build
python -m unittest backend.test_server
```

The backend test suite uses a deterministic synthetic crawl fixture to test assessment creation, persisted history, detail retrieval, evidence extraction, and finding links without depending on third-party internet availability. It does **not** claim that an arbitrary external website is reachable from your machine. Run a real scan from the UI to test live DNS/network access.

## 1. What was built

| Area | Delivered |
|---|---|
| Design system | Warm ivory / porcelain / graphite / carbon token set with saffron, burnt orange, copper, emerald, lime and gold accents. Full token layers for background, surface, text, border, risk, chart, AI, evidence and focus. Light and dark themes authored together. |
| Identity | Geometric Nexus mark — four nodes (data, consent, governance, trust) in a lattice around a single core. Used in navbar, auth, dashboard, loading, favicon and the extension preview. |
| Motion | Unified duration/easing tokens, entrance/exit asymmetry, staggered lists, shared-element tab underline, scroll-driven narrative, agent activation, data-flow pulses. Every animated surface degrades under `prefers-reduced-motion`. |
| Data visualisation | A bespoke SVG chart kit — score dial, multi-series area trend, bar series, donut, heatmap, posture orbit, network graph, flow canvas, timeline, sparkline. No chart library; every chart is hoverable, filterable, keyboard-reachable and reads its colours from tokens. |
| Public site | Cinematic landing with signal-convergence intro, interactive Nexus Core, 11-chapter scroll story, demo URL scanner, platform page, four solution pages, resources, public DPDP Explorer, scan page. |
| Auth & onboarding | Sign in, create account, forgot password, verification, reset password, three-step onboarding wizard with role and objective selection. |
| Workspace | 31 console routes behind a collapsible sidebar shell with command palette (⌘K), AI assistant panel, notification centre, theme switch and account menu. |
| Citizen mode | Separate simplified experience in plain language with no jargon and no scores to decode. |

**47 static routes + 2 dynamic routes. 184 TypeScript modules.**

---

## 2. Architecture

```
UI component  →  service  →  supported live API (assessment / history / evidence)
                         ↘ demo adapter for unsupported workspace modules
```

Three rules hold the whole thing together:

1. **No component imports from `@/data`.** Verified — the UI layer has zero direct data-module imports. Components call services; services own the data source.
2. **Only supported endpoints are called in live mode.** Live assessment creation, history, detail, and evidence use the local backend contract. Other modules remain on explicitly labelled demonstration adapters until their endpoints exist.
3. **Provenance is visible.** Assessment results include a `source` field, history records identify their source, and live evidence is scoped to live assessment IDs so demo evidence is not mixed into a live evidence view.

---

## 3. File structure

```
src/
  app/                    Next.js App Router — routes only, no business logic
    (public)/             marketing shell: landing, platform, solutions, resources, explorer, scan
    auth/                 sign-in, sign-up, forgot-password, verify, reset-password
    onboarding/
    citizen/
    nexus/                the workspace (AppShell layout) — 31 routes
    layout.tsx  not-found.tsx
  components/
    brand/                NexusMark, NexusLogo
    ui/                   Button Card Badge Field Tabs Segmented Dialog SidePanel
                          Table Feedback (Skeleton/EmptyState/Notice/Toast) Tooltip Progress
    viz/                  ScoreDial AreaTrend BarSeries DonutBreakdown Heatmap
                          PostureOrbit NetworkGraph FlowCanvas TimelineTrack Sparkline chartUtils
    common/               PageHeader StatCard FilterBar KeyValue Disclosure Pills
                          DemoBadge Reveal ThemeToggle
    providers/            ThemeProvider AppProviders
  features/               one folder per product area (landing, auth, assessment, xray,
                          dataflow, consent, agents, findings, rules, evidence, governance,
                          reports, monitoring, views, developer, explorer, citizen,
                          notifications, search, assistant, marketing, settings, command-centre)
  layouts/                PublicShell AppShell AuthShell
  services/               the API abstraction — 15 services + http.ts + index.ts
  data/                   the demo dataset (imported only by services)
  hooks/                  useService useFilters useCountUp useReducedMotionSafe
                          useMediaQuery useMounted useKeyboardShortcut
  types/                  the contract between UI and services
  config/                 site.ts routes.ts nav.ts api.ts
  styles/                 globals.css — all design tokens
```

---

## 4. Routes

**Public** `/` · `/platform` · `/solutions` · `/solutions/privacy-intelligence` · `/solutions/consent` · `/solutions/organisations` · `/solutions/citizens` · `/explorer` · `/resources` · `/scan`

**Auth** `/auth/sign-in` · `/auth/sign-up` · `/auth/forgot-password` · `/auth/verify` · `/auth/reset-password` · `/onboarding`

**Citizen** `/citizen`

**Workspace** `/nexus` (Command Centre) · `/nexus/executive` · `/nexus/monitoring` · `/nexus/assessments` · `/nexus/assessments/[id]` · `/nexus/website-intelligence` · `/nexus/live` · `/nexus/privacy-x-ray` · `/nexus/data-flow` · `/nexus/consent` · `/nexus/consent/simulator` · `/nexus/consent/studio` · `/nexus/consent/fairness` · `/nexus/agents` · `/nexus/findings` · `/nexus/findings/[id]` · `/nexus/rules` · `/nexus/evidence` · `/nexus/remediation` · `/nexus/inventory` · `/nexus/retention` · `/nexus/third-parties` · `/nexus/rights` · `/nexus/incidents` · `/nexus/reports` · `/nexus/auditor` · `/nexus/regulatory` · `/nexus/developer` · `/nexus/extension` · `/nexus/explorer` · `/nexus/notifications` · `/nexus/settings`

All routes are declared once in `src/config/routes.ts`. Nothing hard-codes a path.

---

## 5. Services (Stage 2 replacement surface)

| Service | Responsibility | Key endpoints it will call |
|---|---|---|
| `authService` | sign in/up, session, reset, verify, OAuth, onboarding | `/auth/*` |
| `organisationService` | organisation, team, posture dashboard, chart series | `/organisation`, `/organisation/posture` |
| `assessmentService` | list/detail, start, live script, X-Ray, data flow, URL validation | `/assessments/*` |
| `findingService` | list, detail, status change, suggested fix | `/findings/*` |
| `evidenceService` | register, detail, resolution by id | `/evidence/*` |
| `ruleService` | frameworks, requirements, rules | `/rules/*` |
| `consentService` | posture, simulation, fairness, drafts, generation | `/consent/*` |
| `governanceService` | remediation, inventory, retention, third parties, rights, incidents | `/remediation`, `/inventory`, … |
| `agentService` | agent fleet state | `/agents` |
| `reportService` | definitions and generation jobs | `/reports/*` |
| `notificationService` | notifications and monitoring events | `/notifications`, `/monitoring/events` |
| `searchService` | natural-language style global search | `/search` |
| `assistantService` | assistant question/answer | `/assistant/ask` |
| `explorerService` | DPDP explorer topics | `/explorer/topics` |
| `developerService` | DOM privacy scan | `/developer/dom-scan` |

`src/services/http.ts` is the single place HTTP will happen. `USING_DEMO_ADAPTERS` in `src/config/api.ts` is the flag to flip.

---

## 6. Demo data

One fictional organisation — **Anvaya Retail Private Limited** (`anvayaretail.in`, Hyderabad, consumer retail) — and one deep assessment, `asm_2417`:

- 14 pages, 6 forms, 7 personal-data categories, 9 external services
- 20 findings across 9 categories, 3 critical
- 26 evidence artefacts, hashed and timestamped
- 21 rule evaluations against 14 requirements
- 14 remediation tasks, 14 inventory records, 8 retention records, 7 rights requests, 2 incidents
- posture 78/100, confidence 0.82, consent posture 61/100

Every vendor name ending in *(demo)* is invented. Every screen carries a **Demo Assessment** badge.

---

## 7. Dependencies

Runtime: `next` ^15.1 · `react` / `react-dom` ^19 · `framer-motion` ^11.18 · `lucide-react` ^0.469 · `clsx` · `tailwind-merge`
Build: `typescript` ^5.7 · `tailwindcss` ^3.4 · `postcss` · `autoprefixer` · `eslint` + `eslint-config-next`

Deliberately **no chart library**. Every visualisation is hand-built SVG driven by design tokens — it keeps the install small, removes a peer-dependency risk, and gives the product a look no dashboard template can.

---

## 8. Known limitations

1. **`npm install` and the toolchain were not run in the authoring environment** (the package registry was unreachable). The code was validated with a custom static analyser — every `@/` import resolves, every named import matches a real export, every JSX component is defined, every internal `href` maps to a real route, and brace/paren balance is clean across all 184 modules. Run `npm run check` after install; anything the analyser could not see will surface there.
2. **Everything is demo data.** No crawler, no model, no persistence. Status changes, saved notice versions, remediation moves and settings live in React state for the session only.
3. **Authentication is interface-only.** Provider buttons say so explicitly rather than pretending.
4. **Report generation is not implemented.** Requesting a report queues a job so the workflow is visible; no document is produced.
5. **The assistant answers from a fixed script**, matched by intent regex, and says so in the panel.
6. **DPDP content is paraphrase, not law.** Explorer entries and requirement summaries are plain-language orientation written for this project. They are not quotations and carry that disclaimer on every screen that shows them.
7. **The regulatory view is a labelled prototype** with synthetic figures and no relationship to any authority.
8. **The browser extension is a preview, not an extension** (Stage 3).
9. **Localisation is scaffolded, not implemented** — the language selector lists Hindi and Telugu as planned.
10. **Assessment history is a single assessment.** Comparison across runs is stubbed at the monitoring timeline level.

---

## 9. Stage 2 integration points

Work through these in order; nothing else in the UI needs to change.

1. **Transport** — implement `src/services/http.ts` (auth header, error mapping, retries). Set `NEXT_PUBLIC_API_BASE_URL`.
2. **Session** — replace `authService.signIn/signUp/getSession`; introduce a real session provider and route protection for `/nexus/*`. Wire `oauthAvailability()` to actual providers and delete the honesty notice.
3. **Assessment lifecycle** — `assessmentService.startAssessment` posts to `/assessments`; replace the scripted `ActivityEvent[]` with an SSE or WebSocket subscription to `/assessments/:id/stream`. `LiveAssessment` already consumes an event stream shape — swap the `requestAnimationFrame` clock for the socket.
4. **Crawler outputs** — `getXRayFields` and `getDataFlow` become `/assessments/:id/x-ray` and `/assessments/:id/data-flow`. `DiscoveredDataField.region` must come from real capture geometry; the X-Ray overlay already reads percentages.
5. **Rule engine** — `ruleService.listRules` returns per-assessment evaluations from `/rules/evaluations/:assessmentId`. Keep `insufficient_evidence` distinct from `fail`; the UI depends on that distinction.
6. **Evidence store** — `/evidence` must return real hashes and signed URLs. `Evidence.hash` and `capturedAt` already render in the auditor register and the vault.
7. **AI services** — `findingService.generateSuggestedFix`, `consentService.generateNotice` and `assistantService.ask` point at the model service. Keep the `AiDraftBadge` and the "human review recommended" notice on every generated surface.
8. **Mutations** — `updateFindingStatus`, `moveRemediation`, `markNotificationRead` become real writes; add optimistic update + rollback in `useService` or move to a query cache.
9. **Reports** — `requestReport` posts a job; add polling or a socket for `state: queued → building → ready` and a download URL. The job list UI already exists.
10. **Search & notifications** — `searchService.search` moves server-side; `notificationService.listNotifications` gets a live channel.
11. **Settings persistence** — every settings tab maps to `/organisation/settings`; the evidence-retention control must actually govern the evidence store.
12. **Multi-assessment** — the demo assumes one primary assessment. Add an assessment selector to `AppShell` and thread `assessmentId` through the service calls that currently ignore it.

**Do not start Stage 2 from this file — it is the map, not the instruction.**

---

## Accessibility & responsiveness

Semantic landmarks and heading order · skip-to-content link · visible focus ring on every interactive element (never removed) · full keyboard navigation including the command palette, tabs (arrow keys), dialogs (Escape) and charts · `aria-live` on filter results, toasts and chart readouts · colour never the sole carrier of meaning (severity and confidence always carry a label and a number) · 44px minimum touch targets · `prefers-reduced-motion` honoured globally in CSS and per-component in JS · light and dark contrast authored and checked independently · layouts built mobile-first at 375 / 768 / 1024 / 1440.


---

## Phase 3 — complete working slice

Phase 3 keeps the Review 2 crawler/rule engine and simplifies the product into five user-facing areas:

| Area | What it does |
|---|---|
| **Scan** | Enter a public website and run a live same-origin crawl |
| **Dashboard** | Score, risk, confidence, requirement heatmap, charts, findings and rule trace |
| **Evidence** | Search the captured evidence and inspect excerpts, source URLs and hashes |
| **History** | Store unique assessments and view score/confidence/page trends |
| **Extension** | Chrome/Edge Manifest V3 quick-check popup for the current tab |

### End-to-end flow

```text
URL
 ↓
PUBLIC TARGET VALIDATION
 ↓
SAME-ORIGIN CRAWLER
 ↓
PRIVACY EVIDENCE
 ↓
DPDP-ORIENTED RULE ENGINE
 ↓
SCORE + RISK + CONFIDENCE
 ↓
DASHBOARD
 ↓
EVIDENCE / FINDINGS / HISTORY
 ↓
BROWSER EXTENSION
```

### Run locally

Terminal 1:

```powershell
python backend/server.py
```

Terminal 2:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000/nexus`.

The backend reads `PORT` when deployed and defaults to `8000`. The frontend reads `NEXT_PUBLIC_API_BASE_URL` and defaults to `http://localhost:8000/api/v1`.

### Extension

1. Start the backend.
2. Open `chrome://extensions` or `edge://extensions`.
3. Enable **Developer mode**.
4. Choose **Load unpacked**.
5. Select the project's `extension/` directory.
6. Open any public website and click the DPDP Nexus extension.
7. The popup sends the active URL to `/api/v1/review-2/assessments/run` and shows a quick score/status snapshot.

### Important research boundary

The crawler only observes publicly reachable website content. The assessment engine is deterministic and evidence-bounded. `INSUFFICIENT_EVIDENCE` means the system could not observe enough evidence; it is not equivalent to a confirmed legal violation. The project does not certify DPDP compliance and cannot determine private backend processing, actual retention, contracts or legal applicability.

Advanced semantic NLP/LLM reasoning can be added as a future intelligence layer. The current Phase 3 result remains reproducible because the final score is controlled by explicit rules rather than a generative model.

### Validation

The source tree has been type-checked with:

```bash
npm run typecheck
```

The Python API and extension JavaScript were syntax-checked. A full Next.js production build may require the Next.js native SWC binary to be available locally; if it is not already cached, run `npm install` on a machine with network access before `npm run build`.

---

## Phase 3 verification update (2026-10-22)

See [`COMPLETION_REPORT.md`](./COMPLETION_REPORT.md) for the exact test results and remaining limitations. The current backend uses a local SQLite database and exposes only the implemented health, mode, requirements, scan, history, assessment detail, and evidence routes. Other workspace modules remain demo/incomplete unless explicitly backed by one of those routes.

### Windows quick start

From this project directory, use PowerShell:

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
Copy-Item backend/.env.example backend/.env
```

In Terminal 1:

```powershell
python backend/server.py
```

In Terminal 2:

```powershell
npm.cmd run dev
```

Open `http://localhost:3000/scan`. Backend API base: `http://localhost:8000/api/v1`. To run backend tests, execute `python -m unittest backend.test_server`. `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` should be run after a successful `npm.cmd ci`; in the packaging environment dependency installation timed out, so the frontend typecheck/build status remains unverified here.
