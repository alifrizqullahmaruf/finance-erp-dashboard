# Northstar

> Finance ERP dashboard for small business — CSV-based monthly closing system. Portfolio MVP demonstrating Next.js 16 + React 19 + Tailwind v4, type-safe data modeling, and AI-ready architecture.

[![Built with Next.js](https://img.shields.io/badge/Next.js-16.2-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-2D6F66.svg)](#license)

**Live demo**: _add Vercel URL after deployment_
**Hero**: `/closing` (oversized serif KPI triptych — the visual signature)

---

![Closing dashboard — Triptych KPI hero](docs/screenshots/closing-dashboard.png)

> Capture this screenshot manually after `npm run dev`: open `/closing` in a 1440-wide window, full screenshot, save to `docs/screenshots/closing-dashboard.png`. Remove this note once committed.

---

## Highlights

- **Triptych KPI hero** — Net Profit, Cash Balance, Closing Readiness Score rendered in Fraunces 88px Light with tabular figures. Single signature element across the entire app.
- **Real Web Crypto SHA-256** closing hash (`crypto.subtle.digest`), not a string mock. Deterministic, browser-native, no polyfill.
- **Role-aware UI** with three personas (Owner / Admin / Viewer) wired through a `can(role, feature)` permission table that drives sidebar visibility, CTA hiding, and the period-close action gate.
- **Pure aggregation core** in `src/lib/closing/*` — zero React / store imports. Same functions will power Server Actions when a real backend lands.
- **Lazy-merge mutation pattern** — 10 000 deterministic dummy transactions stay immutable; period closes and transaction locks live as deltas in Zustand. Never loads the full dataset into client state.
- **Editorial Finance** visual identity — Fraunces + Inter Tight + JetBrains Mono, OKLCH warm-paper light + ink-blue dark, muted moss + oxide red for P&L (no saturated Bloomberg coloring), one coordinated entrance motion only.
- **Mobile responsive** with sheet/drawer sidebar at < 768 px; hamburger toggle, ESC + backdrop + route-change auto-close, body scroll lock.
- **Programmatic Open Graph image** at `/opengraph-image` via Next 16 `ImageResponse` — renders a Triptych mockup at 1200×630 for link previews.

---

## Quick start

```sh
npm install
npm run dev
```

Open <http://localhost:3000>. The root redirects to `/dashboard`. Use the **dev role switcher** (top-right, dashed mono chip) to flip between Owner / Admin / Viewer — sidebar entries and CTAs respond live. State is in-memory; reload resets to Owner.

```sh
npm run build       # Production build (Next.js Turbopack)
npm run lint        # ESLint (clean)
```

---

## What it does

A small business in Mexico runs through monthly closing across 25 accounts (banks, marketplaces, payment gateways, cash). Northstar walks them through it:

1. **Upload** CSV from each account (BBVA, Santander, Mercado Pago, PayPal, Amazon, Shopify, etc.)
2. **Categorize** transactions via rules first, then mock AI fallback; low-confidence items hit a review queue
3. **Match** transfers between accounts; **reconcile** statement vs. computed balance
4. **Close inventory** (`COGS = opening + purchases − closing`); compare gross margin against historical average
5. **Block** closing if any of 6 categories are unresolved
6. **Close period** — Owner only. Generates SHA-256 snapshot hash, locks transactions, appends audit log
7. **Report** across 12 sub-reports (P&L, cashflow, MSI receivables, marketplace fees, working capital, etc.)

---

## Scope

This MVP delivers a **focused portfolio subset**: three slices fully built, seven slices documented as placeholders with per-route acceptance criteria.

### Built (v0.1)

| Slice | Route | What it delivers |
|---|---|---|
| **Foundation** | — | `src/`-rooted Next 16 layout, AppShell + responsive sidebar (desktop collapsible + mobile sheet drawer), TypeScript types with branded IDs, deterministic dummy data (mulberry32 PRNG), permission table, AI provider interface, role switcher, Editorial Finance tokens |
| **Closing Dashboard** | `/closing` | Triptych KPI hero, blocking validations panel, 12-month period timeline, 3×3 secondary KPI grid, 25-account upload status grid, owner-only period close with 3-step confirmation modal + SHA-256 snapshot + atomic mutation store |
| **Polish & Ship** | `/dashboard` | Sidebar full-height fix, mobile sheet pattern, dashboard landing (welcome + mini KPIs + recent activity + role-gated quick actions), README, branding (SVG favicon + programmatic OG image + expanded metadata) |

### Placeholder (v0.2+ — acceptance criteria documented in-app)

| Route | Future slice |
|---|---|
| `/upload` | CSV upload + parser engine (template detection, balance continuity, dedup) |
| `/review` | Review queue (low-confidence transactions, accept / correct / create-rule flow) |
| `/transactions` | Transactions editor (TanStack Table + Virtual for 10k rows, inline edit, bulk, filter, sort, audit drawer) |
| `/reports` | 12 sub-reports with Recharts + simulated PDF / CSV export |
| `/inventory` | Inventory closing UI (COGS calculator + margin anomaly warning) |
| `/cash` | Mobile-first manual cash entry |
| `/settings` | Master data CRUD (Accounts, Categories, Rules, CSV Templates) |

See the [PRD §17 acceptance criteria split](./PRD_Finance_ERP_Dashboard.md#17-acceptance-criteria) for the full Met-vs-Deferred matrix (11/30 met, 19/30 deferred — and 4/4 of the architectural quality criteria met).

---

## Visual direction

Editorial Finance, **refined-minimalism** (not maximalism) — finance ERP rewards trustworthy boredom. The full direction was locked at the [visual-direction brainstorm](docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md):

- **Typography** — Fraunces (display, optical sizing) + Inter Tight (sans) + JetBrains Mono (numerals, IDs, hashes)
- **Color** — OKLCH tokens. Warm-paper light surface, ink-blue dark surface. Muted moss + oxide red for P&L money. Deep teal accent reserved for one earned moment (the "Close & Lock" confirm button).
- **Money rule** — positives stay ink, negatives wrap in parentheses `(1,250.50)` colored `--color-neg`. No Bloomberg-saturated red/green.
- **Signature element** — oversized serif KPI numbers at 88 px Light Fraunces — exclusive to `/closing`.
- **Motion** — one coordinated entrance only (sidebar stagger fade on first paint); no hover lifts, no button bounces. Honors `prefers-reduced-motion`.

Five rejected accents are explicitly documented to prevent re-introduction: italic Fraunces meta labels, decorative horizontal rules, drop caps, saturated P&L coloring, and positive numbers colored with `--color-pos`.

---

## Architecture

```
src/
├── app/                     # Next 16 App Router
│   ├── (app)/               # Authenticated shell — single root layout
│   │   ├── dashboard/       # Landing (built)
│   │   ├── closing/         # Hero screen (built)
│   │   └── … 7 placeholders
│   ├── icon.svg             # Brand mark — auto-discovered by Next
│   ├── layout.tsx           # Root layout + Editorial Finance font triad
│   └── opengraph-image.tsx  # 1200×630 OG generator via ImageResponse
├── components/
│   ├── ui/                  # Primitives (Button, Card, Badge, Modal, Tooltip)
│   ├── layout/              # AppShell, Sidebar, TopBar, RoleSwitcher, MobileSidebarSheet
│   ├── closing/             # Triptych, BlockingValidationsPanel, PeriodTimeline, …
│   └── dashboard/           # Landing-only components
├── lib/
│   ├── closing/             # Pure aggregation core (zero React/store imports)
│   ├── ai/                  # AIProvider interface + MockAIProvider strategy pattern
│   ├── data-merge.ts        # Lazy-merge immutable seed + mutation deltas
│   ├── permissions.ts       # Role × feature matrix + can() / canEdit()
│   ├── format.ts            # Money formatters + aria-label builders
│   └── utils.ts             # cn() className combiner
├── stores/
│   ├── useSessionStore.ts   # Role, sidebar collapse, mobile sheet state
│   └── useMutationsStore.ts # Period overrides, tx locks, audit log appends
├── data/                    # Deterministic generators (mulberry32 seed)
└── types/                   # 11 entity interfaces + branded IDs
```

### Design decisions worth highlighting

- **Pure aggregation in `src/lib/closing/*`** — every KPI computation is a function with no React, no store, no I/O. Reusable across Reports slice + future Server Actions without refactor. Verified by `grep -RE "import.*react|import.*zustand" src/lib/closing/` returning empty.
- **Branded ID types** — `UserId`, `AccountId`, `TransactionId` etc. are `Brand<string, T>`. Compile-time only, zero runtime cost. Prevents passing `AccountId` into a function expecting `TransactionId`.
- **Atomic period close** — single Zustand `set()` call updates the period override map, locked-tx ID set, and appends the audit entry. No partial state visible to subscribers. Idempotent on re-close.
- **Native `<dialog>` element** for the 3-step close confirmation modal — focus trap and ESC handling are built into the browser; no custom focus-trap library.
- **Hairline dividers via `gap-px` + `bg-[--color-border]`** — produces 1 px structural dividers across Triptych, secondary grid, timeline, and account grid without re-introducing decorative horizontal-rule lines.

---

## Roadmap

- [x] **#001 Foundation** — types, dummy data, layout shell, role switcher, AI provider, visual identity
- [x] **#002 Closing Dashboard** — Triptych hero, blocking validations, period close engine
- [x] **#003 Polish & Ship** — sidebar fix, mobile sheet, dashboard landing, README, branding
- [ ] **#004 Transactions Editor** — TanStack Table + Virtual for 10 k rows
- [ ] **#005 Reports** — 12 sub-reports with Recharts
- [ ] **#006 CSV Upload** — parser engine + 25-account checklist as upload action
- [ ] **#007 Review Queue** — categorization workflow with mock AI flow
- [ ] **#008 Inventory Closing** — COGS calculator UI
- [ ] **#009 Configuration** — master data CRUD (Accounts, Categories, Rules, CSV Templates)
- [ ] **#010 Mobile Cash Entry** — mobile-first surface for cash transactions

Each completed slice has a detailed plan document in [`docs/plans/`](./docs/plans/).

---

## Deploy

The app is deployment-ready for Vercel out of the box — no `vercel.json`, no env vars required. After pushing to GitHub:

1. Sign in at <https://vercel.com>
2. Import the GitHub repo
3. Accept the auto-detected Next.js framework + build settings
4. Deploy

Web Crypto SHA-256 requires a secure context — Vercel serves over HTTPS automatically, so the close-period flow works in production. The dummy data is bundled in the build; no external services or databases needed.

---

## Documentation

| Document | Purpose |
|---|---|
| [PRD](./PRD_Finance_ERP_Dashboard.md) | Full product requirements with v0.1 Built vs v0.2+ Deferred split |
| [Visual direction brainstorm](./docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md) | Locked-in aesthetic decisions + rejected alternatives |
| [Foundation plan (#001)](./docs/plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md) | Types, data, layout, permissions |
| [Closing Dashboard plan (#002)](./docs/plans/2026-05-10-002-feat-closing-dashboard-plan.md) | Triptych hero, period close engine |
| [Polish & Ship plan (#003)](./docs/plans/2026-05-11-001-feat-polish-and-ship-plan.md) | Sidebar fix, mobile sheet, branding |
| [Foundation notes](./docs/foundation.md) | Quick reference for downstream slice contributors |

---

## Tech stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 16 App Router | Server Components for page-level aggregation; Client islands for interactivity |
| Runtime | React 19 | `use()` hook, async Server Components, ref-as-prop |
| Styling | Tailwind CSS v4 | `@theme` block + OKLCH tokens; no `tailwind.config.js` |
| Type system | TypeScript strict | Branded IDs, exhaustive enum mapping, no `any` |
| State | Zustand v5 | Per-domain stores, Map/Set deltas with explicit immutability |
| Validation | Zod | Schema-first guardrails (installed; consumed by upcoming slices) |
| Icons | Lucide React | Stroke 1.5, sized 16 px default — coherent with editorial line weight |
| Variants | `class-variance-authority` | Component variant API |
| Crypto | Web Crypto API | `crypto.subtle.digest` for SHA-256 — browser-native, no dep |

Deferred to slices that need them: `@tanstack/react-table`, `@tanstack/react-virtual`, `recharts`, `react-hook-form`. Foundation deliberately ships a slim bundle.

---

## Author

**Alif Rizqullah M** — built as a portfolio project to demonstrate full-stack frontend craftsmanship on a non-trivial domain (finance ERP) without the crutch of a backend.

If you are a recruiter or potential client and want context on any architectural decision, the per-slice plan documents in [`docs/plans/`](./docs/plans/) explain the *why* behind every meaningful choice.

---

## License

MIT — see source. Not production-ready: no real persistence, no real authentication, no real bank/marketplace integration. Use at your own discretion.
