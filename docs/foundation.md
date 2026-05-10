# Foundation Notes

Decisions locked during the Foundation slice (plan #001, branch `feat/foundation-slice`). Full rationale lives in:

- [Plan](./plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md)
- [Brainstorm — Editorial Finance visual direction](./brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md)

This file is the quick reference for future slice contributors.

## Project layout

- All app code lives under [`src/`](../src/). Migrated from root-level `app/` (preserved via `git mv`).
- Path alias: `@/*` → `./src/*` (tsconfig.json).
- App Router with single root layout at `src/app/layout.tsx` and authenticated shell at `src/app/(app)/layout.tsx`. Avoid creating multiple route-group root layouts — Next.js 16 triggers a full HTML reload between them.

## State

- Zustand v5, **per-domain stores** (`src/stores/use*Store.ts`). Foundation only ships [`useSessionStore`](../src/stores/useSessionStore.ts) for current role + sidebar collapse. Slices add their own stores.
- **In-memory only** — no `localStorage`, no persistence middleware. Reload returns to defaults. PRD §5 mandates no real auth in MVP.
- Stores are Client-only; never consume from a Server Component.

## Permissions

- Encoded as a `(role, feature) → access` matrix in [`src/lib/permissions.ts`](../src/lib/permissions.ts) per PRD §7.
- Helpers: `can(role, feature)`, `canEdit(role, feature)`, `accessLevel(role, feature)`.
- Sidebar visibility derived from `FEATURE_NAV` filtered by `can()`. The 9 nav entries match PRD §16 exactly. Audit log access (PRD §7) is feature-gated but accessed via drawer in Transactions Editor — not its own route.

## Visual identity

Editorial Finance, refined-minimalism direction (NOT maximalism — finance ERP rewards trustworthy boredom).

- **Typography**: Fraunces (display, optical sizing) + Inter Tight (sans) + JetBrains Mono (mono). Loaded via `next/font/google`.
- **Color tokens**: OKLCH in `src/app/globals.css` `@theme` block. Warm-paper light + ink-blue dark. Single accent (deep teal). Money colors muted (moss `--color-pos`, oxide red `--color-neg`).
- **Number rule**: positives stay `--color-foreground`; only negatives use `--color-neg` *and* parentheses convention `(1,250.50)`. The `--color-pos` token is reserved for status badges, **never** for numbers.
- **KPI utility classes**: `.kpi-hero` (Fraunces 88px Light, for triptych on Closing Dashboard), `.kpi-secondary` (Fraunces 32px), `.num` (JetBrains Mono tabular), `.num-display` (Fraunces tabular).
- **Motion**: single coordinated entrance — sidebar entries stagger-fade on first paint via the `[data-nav-item]` attribute. No hover lifts, no button bounces. Honors `prefers-reduced-motion`.
- **Rejected accents** (do NOT re-introduce): italic Fraunces meta labels, 1px horizontal rule separators, drop caps on page titles, saturated Bloomberg P&L coloring, positive numbers colored with `--color-pos`. See plan UI Direction § "Editorial Accents Explicitly REJECTED".

## Dummy data

- Deterministic generators in [`src/data/`](../src/data/), seeded by mulberry32 PRNG ([`_seed.ts`](../src/data/_seed.ts)).
- Default seed: `42`. Same seed → identical output across runs (stable screenshots, deterministic acceptance tests).
- `getDummyDataset(seed?)` in [`src/data/index.ts`](../src/data/index.ts) returns the full bundle. Heavy generators (10k transactions) are dynamic-import-friendly — never import them from layout components.
- Volumes: 3 users, 1 business, 25 accounts, 22 CSV templates, 50 CSV uploads, 30 categories, 40 categorization rules, 10,000 transactions (≈100 with `aiConfidence < 0.85` for the review queue), 50 transfer matches, 12 monthly inventory closings, 12 monthly period closings, 100 audit logs.

## AI integration

- Strategy pattern: [`AIProvider`](../src/lib/ai/ai-provider.ts) interface + [`MockAIProvider`](../src/lib/ai/mock-ai-provider.ts) implementation (keyword pattern matcher).
- Future providers (OpenAI, Gemini, Groq, Claude) implement the same interface. Slice 4 (Categorization Engine) wires the provider in; no other slice talks to AI directly.

## What slice 2+ inherits

Foundation guarantees the following are stable and shouldn't be redefined:

- [`@/types`](../src/types/) — 11 entity interfaces + branded IDs
- [`@/data`](../src/data/) — every generator
- [`@/lib/permissions`](../src/lib/permissions.ts) — `can()` and friends
- [`@/lib/ai/ai-provider`](../src/lib/ai/ai-provider.ts) — AI contract
- [`@/stores/useSessionStore`](../src/stores/useSessionStore.ts) — role + sidebar state
- [`@/components/ui/{button,card,badge}`](../src/components/ui/) — primitive styling
- [`@/components/layout/AppShell`](../src/components/layout/AppShell.tsx) — sidebar + topbar grid
- `globals.css` `@theme` block, utility classes (`.kpi-hero`, `.kpi-secondary`, `.num`, `.num-display`), motion keyframes

If a slice needs to break any of these contracts, raise it in a new brainstorm before implementing — don't fork conventions silently.
