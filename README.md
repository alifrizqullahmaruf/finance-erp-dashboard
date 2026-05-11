# Northstar

Finance ERP dashboard for small business — CSV-based monthly closing system, AI-ready architecture, dummy data only. Portfolio MVP.

![Closing dashboard — Triptych KPI hero](docs/screenshots/closing-dashboard.png)

> Capture this screenshot manually after `npm run dev`: open `/closing`, full window, save to `docs/screenshots/closing-dashboard.png`. The triptych is the visual signature.

## Stack

- **Next.js 16** App Router + **React 19** + **Tailwind CSS v4** (`@theme` block, OKLCH tokens)
- **TypeScript** strict, branded ID types, 11 entity interfaces
- **Zustand v5** for session + mutation state (in-memory only, no persistence)
- **Web Crypto API** (`crypto.subtle.digest`) for SHA-256 closing snapshot
- **Lucide React** icons, **class-variance-authority** for variants
- No backend, no DB, no real auth — dummy data via deterministic mulberry32 PRNG

## Run

```sh
npm install
npm run dev
```

Open <http://localhost:3000>. You will be redirected to `/dashboard`. Use the dev role switcher (top-right, dashed mono chip) to flip between Owner / Admin / Viewer — sidebar entries and CTAs respond to role. State is in-memory; reload resets to Owner.

```sh
npm run build       # production build (Next.js Turbopack)
npm run lint        # ESLint
```

## What it does

Walks a small business through a monthly closing flow:

1. **Upload** CSV from 25 accounts (BBVA, Santander, Mercado Pago, PayPal, Amazon, Shopify, etc.)
2. **Categorize** transactions via rules + mock AI suggestions; low-confidence items hit a review queue
3. **Match** transfers between accounts; **reconcile** statement vs. system balance
4. **Close inventory** (COGS = opening + purchases − closing); compute gross margin
5. **Block** closing if any of 6 categories are unresolved (uncategorized txns, missing uploads, discrepancies, pending matches, inventory incomplete, balance continuity)
6. **Close period** (Owner only) → SHA-256 snapshot hash + lock transactions + audit log entry
7. **Report** across 12 sub-reports (P&L, cashflow, MSI receivables, marketplace fees, etc.)

## Scope

This MVP ships with two slices fully built and eight more scoped as placeholders that document the acceptance criteria for each route.

### Built

| Slice | What it delivers |
|---|---|
| **Foundation** (#001) | `src/`-rooted Next 16 layout, AppShell + responsive sidebar (desktop collapsible + mobile sheet drawer), TypeScript types with branded IDs, deterministic dummy data (3 users, 1 business, 25 accounts, 22 CSV templates, 50 uploads, 30 categories, 40 rules, 10 000 transactions, 50 transfer matches, 12 inventory + period closings, 100 audit logs), permission table, AI provider interface, role switcher, Editorial Finance visual identity tokens (Fraunces + Inter Tight + JetBrains Mono, OKLCH warm-paper light + ink-blue dark) |
| **Closing Dashboard** (#002) | `/closing` route — **Triptych KPI hero** (Net Profit + Cash Balance + Closing Readiness Score in Fraunces 88px Light), blocking validations panel, 12-month period timeline, 3×3 secondary KPI grid, 25-account upload status grid, owner-only period close action with 3-step confirmation modal (summary → SHA-256 hash preview → confirm), atomic mutation store applying period override + tx lock + audit log entry |
| **Polish & Ship** (#003) | Sidebar full-height fix, mobile sheet pattern, `/dashboard` landing (welcome + mini KPIs + recent activity + role-gated quick actions), this README, branding |

### Placeholder (acceptance criteria documented per route)

- `/upload` — CSV upload with template detection + duplicate dedup
- `/review` — Mock-AI confidence-low transactions awaiting accept/correct/create-rule
- `/transactions` — 10k-row virtualized data grid (TanStack Table + Virtual)
- `/reports` — 12 sub-reports with Recharts
- `/inventory` — COGS calculator
- `/cash` — Mobile-first manual cash entry
- `/settings` — Master data CRUD (Accounts, Categories, Rules, CSV Templates)

Each placeholder page declares its own acceptance criteria — see [PRD §9](./PRD_Finance_ERP_Dashboard.md) and the per-slice plans.

## Visual direction

Editorial Finance, refined-minimalism (not maximalism) — finance ERP rewards trustworthy boredom. Decisions locked at the [visual direction brainstorm](docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md):

- **Typography**: Fraunces (display, optical sizing) + Inter Tight (sans) + JetBrains Mono (numerals, IDs, hashes)
- **Colors**: OKLCH tokens, warm-paper light + ink-blue dark, muted moss + oxide red for P&L (no saturated Bloomberg green/red)
- **Money rule**: positives stay ink, negatives wrapped in parentheses `(1,250.50)` colored `--color-neg`
- **Signature element**: oversized serif KPI numbers at 88px Light Fraunces — exclusive to `/closing`
- **Motion**: one coordinated entrance (sidebar fade-in stagger); no hover lifts, no button bounces; honors `prefers-reduced-motion`
- **Deep teal accent** reserved for one earned moment: the "Close & Lock" confirm button; everywhere else stays outlined/ghost

## Architecture notes

- **Pure aggregation**: `src/lib/closing/*` contains zero React/Zustand imports — reusable by future Reports slice and trivially callable from Server Actions when a real backend lands.
- **Lazy-merge state**: dummy data is immutable seed; mutations (closed periods, locked transactions, appended audit logs) live in `useMutationsStore` as deltas. Read functions in `src/lib/data-merge.ts` merge on demand — never loads 10k transactions into client state.
- **SHA-256 closing hash**: `crypto.subtle.digest` with pipe-delimited input (`period|revenue|expense|netProfit|closedAt`); deterministic, browser-native, no polyfill. Requires secure context (localhost or HTTPS).
- **Server vs Client boundaries**: Page components fetch dataset + run aggregation on the server. Client islands only where state interaction needs it (period selector, role-gated CTAs, modal, role switcher).
- **AI-ready**: `src/lib/ai/ai-provider.ts` defines the contract; `MockAIProvider` is a keyword pattern matcher. Future `OpenAIProvider` / `GeminiProvider` / `GroqProvider` / `ClaudeProvider` drop in without refactor.

## Docs

- [PRD](./PRD_Finance_ERP_Dashboard.md)
- [Visual direction brainstorm](./docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md)
- [Foundation plan](./docs/plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md)
- [Closing Dashboard plan](./docs/plans/2026-05-10-002-feat-closing-dashboard-plan.md)
- [Polish & Ship plan](./docs/plans/2026-05-11-001-feat-polish-and-ship-plan.md)
- [Foundation notes](./docs/foundation.md)

## License

Source available for portfolio review. Not production-ready — no real persistence, no real auth, no real bank integration. Use at your own risk.
# finance-erp-dashboard
