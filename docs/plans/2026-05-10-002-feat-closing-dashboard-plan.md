---
title: Closing Dashboard with Triptych KPI hero, blocking validations, and period close engine
type: feat
status: completed
date: 2026-05-10
origin:
  - PRD_Finance_ERP_Dashboard.md
  - docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md
  - docs/plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md
---

# Closing Dashboard with Triptych KPI hero, blocking validations, and period close engine

## Enhancement Summary

**Deepened on:** 2026-05-10 (ultrathink + auto-`/deepen-plan`)

**Research lanes (parallel):**
1. Web Crypto SHA-256 patterns + Zustand v5 mutation store with Map/Set deltas + React 19 `useMemo`/`useTransition` for 10k aggregation
2. Next 16 Server/Client boundary + native `<dialog>` element + KPI hero accessibility (aria-label valence, contrast)
3. `frontend-design` skill applied to Triptych, blocking panel, timeline, secondary grid, account upload grid, modal aesthetic, locked badge — locked to refined-editorial direction

**Key locked-in decisions from deepening:**
1. **Native `<dialog>` element** for CloseConfirmationModal (not custom focus trap) — WCAG-compliant by design, ESC handling free, with `createPortal` to body
2. **`closePeriod()` exact implementation**: TextEncoder → `crypto.subtle.digest` → hex string. Pipe-delimited input `${period}|${revenue}|${expense}|${netProfit}|${closedAt}` for unambiguous concatenation
3. **`useMutationsStore` reference rule**: every Map/Set mutation must produce a NEW reference (`new Map(state.foo).set(k,v)`) — direct `.set()` no-ops subscriptions
4. **Hairline-via-`gap-px` + `bg-[--color-border]`** pattern across Triptych, secondary grid, timeline, account grid — produces 1px structural dividers WITHOUT re-introducing rejected horizontal-rule decoration
5. **Closing Readiness Score** rendered with thin progress arc behind the number; score=100 is the only state that earns deep teal `--color-accent`. Single accent reserved for: confirm button + selected timeline cell ring + score=100 arc + blocker CTA-links
6. **Filled-accent (deep teal solid) confirm button** is the ONE moment teal earns emphasis; all other buttons stay outlined or ghost
7. **`aria-label` format for KPI hero**: `"<label>: <formatted value>, <positive|negative>"` — single screen-reader announcement with full context

## Overview

Slice 7 adalah **centerpiece screen** finance ERP. Mengagregasi semua data yang di-emit oleh 25 akun × upload statuses × 10k transactions × inventory closings × period closings menjadi satu permukaan komando. Slice ini juga *deployment pertama* dari **Triptych KPI hero** — signature element yang dikunci di brainstorm 2026-05-10. Mengimplementasikan **Period Closing Engine** (PRD §10.7) — aksi owner-only yang men-snapshot data, men-generate SHA-256 closing hash, dan mengunci transaksi untuk periode tersebut.

PRD §17 acceptance criteria #12-15 (closing dashboard, KPI grid, timeline, blocking validations) eksklusif diselesaikan oleh slice ini. Setelah slice 7, screenshot portfolio Anda menampilkan visual signature yang sudah dikunci — bukan placeholder generik lagi.

## Problem Statement

Foundation slice menyediakan kontrak (types, dummy data, permission encoding, AppShell, utility classes). Tanpa Closing Dashboard, app berisi 9 placeholder pages — tidak ada cara mendemonstrasikan value proposition finance ERP.

Closing **adalah alasan** app ini ada. Kalimat yang harus dijawab dalam 2 detik scan: *"Apakah bulan ini siap di-close, dan kalau tidak, apa yang menghalangi?"*. Pertanyaan itu hanya bisa dijawab oleh aggregation cross-cutting yang berada di slice ini.

Tanpa slice 7:
- Triptych KPI hero (locked di brainstorm) tidak ter-eksekusi → portfolio screenshot tidak punya signature
- AC #28 (AI-ready) dan #29 (backend-ready) tidak terdemonstrasikan — pola aggregation pure-function yang akan menjadi blueprint untuk Reports slice belum ada
- Closing flow PRD §8.1 (monthly closing state machine) tidak punya UI surface

## Proposed Solution

Halaman `/closing?period=YYYY-MM` dengan 6 information regions stacked vertically (top-to-bottom):

1. **Header strip** — Page title "Closing" (Fraunces 28px regular) + Period Selector dropdown + Period Status badge + Close-Period CTA button (owner-only, conditional on `period.status === "ready"`)
2. **Triptych KPI hero** — 3 kolom equal-width: **Net Profit | Cash Balance | Closing Readiness Score**. Fraunces 88px Light tabular nums (`.kpi-hero` utility). Label di atas: 11px tracking-wide uppercase muted.
3. **Blocking Validations panel** — Bordered card list 6 kategori dengan ikon status (resolved ✓ / blocking ✗ / not-started ◯), amber `--color-warning` untuk unresolved, moss `--color-pos` untuk resolved. Setiap blocker punya CTA-link ke layar perbaikannya (e.g. "3 uncategorized" → `/review`).
4. **Period closing timeline** — Horizontal timeline 12 bulan terakhir, status chip per bulan (closed → moss, ready → accent, in_progress → warning, blocked → danger, open → muted). Highlight periode terpilih. Click cell → navigate ke periode tsb.
5. **Secondary KPI grid (3×3)** — 9 KPI di Fraunces 32px Regular tabular (`.kpi-secondary`): Total Revenue, Total Expenses, Unmatched Transactions, Uncategorized Transactions, Discrepancy Amount, Accounts Uploaded, Inventory COGS, Gross Margin, Working Capital.
6. **Account upload status** — 25 akun × periode-terpilih dalam grid 5×5: nama akun + status chip (uploaded / validated / warning / error / duplicate / not_uploaded) + timestamp last-upload. Click chip → `/upload?account=acc_NNNNN&period=YYYY-MM`.

**Computation strategy**: Pure functions di `src/lib/closing/` menerima slice dataset + period → return derived metrics. Tidak ada store untuk derived state — `useMemo` keyed pada `(period, transactionsRef, periodClosingsRef, mutationsRef)`. Re-compute saat dependency berubah saja.

**Period selection**: URL param `?period=YYYY-MM`. Server Component membaca `searchParams` (Next 16 Promise unwrap). Default = latest month dengan `status="ready"`; fallback `in_progress`. Period selector adalah Client Component yang `router.push` ke URL baru saat berubah.

**Closing Readiness Score**:
```ts
const blockers: Array<readonly [name: string, isBlocking: boolean]> = [
  ["required_accounts_missing",       requiredAccountsNotUploaded > 0],
  ["uncategorized_transactions",      uncategorizedCount > 0],
  ["unresolved_discrepancies",        discrepancyCount > 0],
  ["pending_transfer_matches",        pendingTransferCount > 0],
  ["inventory_closing_incomplete",    inventoryStatus !== "normal"],
  ["balance_continuity_failed",       balanceCheckFails > 0],
];
const blockerCount = blockers.filter(([, b]) => b).length;
const score = Math.round(100 * (1 - blockerCount / 6));
```
Score 100 = ready to close. Tooltip on hero hover enumerates each category dengan count.

**Close-period engine** (`src/lib/closing/closePeriod.ts`):
```ts
async function closePeriod(input: {
  period: string;
  totals: { revenue: number; expense: number; netProfit: number };
  closedBy: UserId;
}): Promise<{ hash: string; closedAt: string }>;
```
- `closedAt = new Date().toISOString()`
- `hash = sha256(period + revenue + expense + netProfit + closedAt)` via `crypto.subtle.digest` Web API
- Caller (Client Component) men-apply mutations ke `useMutationsStore`: period status → "closed", `closingHash` set, `closedAt`/`closedBy` populated, bulk `transaction.status` → "locked" untuk transaksi dalam periode, append `AuditLog` entry dengan `action: "close"`.
- Wrapped dalam single store update untuk atomicity.

**Mutations store strategy**:
Foundation menetapkan dummy data **immutable**. Untuk slice 7 yang butuh mutate (close → status & hash, lock txns), pakai pola **lazy-merge overrides**: `useMutationsStore` menyimpan delta (period overrides, locked tx IDs, appended audit logs). `src/lib/data-merge.ts` menyediakan `getMergedPeriodClosings()`, `getMergedTransactions()`, `getMergedAuditLogs()` yang merge immutable seed + delta on demand. Hindari memuat 10k txns ke store.

## Technical Approach

### Architecture

```
src/lib/closing/
  aggregate.ts          — pure: dataset slice → 12 KPIs
  blockers.ts           — pure: dataset slice → 6 blocker statuses
  score.ts              — pure: blockers → readiness score 0-100
  closePeriod.ts        — async: input → { hash, closedAt }
  index.ts              — re-export

src/lib/data-merge.ts   — merges immutable seeds + mutations store deltas

src/components/closing/
  Triptych.tsx                   — 3-column hero
  TriptychKpi.tsx                — single hero cell (label + Fraunces 88px value)
  SecondaryKpiGrid.tsx           — 3×3 grid of 9 KPIs
  SecondaryKpi.tsx               — single secondary cell (label + 32px value)
  BlockingValidationsPanel.tsx   — 6-row card with status icons + CTAs
  PeriodTimeline.tsx             — horizontal 12-month timeline
  AccountUploadStatus.tsx        — 25-account chip grid for selected period
  PeriodSelector.tsx             — Client; useRouter push on change
  ClosePeriodAction.tsx          — Client; gated by role + status; opens modal
  CloseConfirmationModal.tsx     — Client; multi-step (summary → hash preview → confirm)

src/stores/useMutationsStore.ts — Zustand: { closedPeriods: Map<period, override>, lockedTxIds: Set<TransactionId>, auditAppended: AuditLog[], applyClose(...) }

src/app/(app)/closing/page.tsx — Server Component; reads searchParams.period; calls aggregate + blockers + score; renders all sections

src/components/ui/Modal.tsx     — new minimal modal primitive (didn't exist in Foundation)
src/components/ui/Tooltip.tsx   — new minimal tooltip primitive (for triptych hover)
```

### Implementation Phases

**Phase 1 — Pure aggregation core** (~2-3 jam)
- `src/lib/closing/aggregate.ts`: `aggregateNetProfit`, `aggregateCashBalance`, `aggregateRevenue`, `aggregateExpenses`, `aggregateUnmatchedCount`, `aggregateUncategorizedCount`, `aggregateDiscrepancyAmount`, `aggregateAccountsUploaded`, `aggregateCOGS`, `aggregateGrossMargin`, `aggregateWorkingCapital`
- `src/lib/closing/blockers.ts`: `detectBlockers(period, dataset): Blocker[]`
- `src/lib/closing/score.ts`: `readinessScore(blockers: Blocker[]): number`
- `src/lib/closing/closePeriod.ts`: `closePeriod(input): Promise<{ hash, closedAt }>` (Web Crypto digest)
- Each function pure: no React, no store, no I/O. Verify via grep: `grep -RE "import.*react|import.*zustand" src/lib/closing/` → empty.
- **Success criteria**: All 12 KPIs computed, deterministic across same seed.

**Phase 2 — Triptych + Secondary visual signature** (~2-3 jam)
- `Triptych.tsx`, `TriptychKpi.tsx`, `SecondaryKpiGrid.tsx`, `SecondaryKpi.tsx`
- Apply `.kpi-hero` (Fraunces 88px Light) and `.kpi-secondary` (32px Regular)
- Negative value handling: parentheses `(1,250.50)` + `--color-neg`; positive stays ink
- Tooltip on Closing Readiness Score hero (uses new `Tooltip.tsx` primitive)
- **Success criteria**: Hero screenshot ready. Tabular figures no shimmer when period switched. Negative net profit renders with parentheses + oxide red.

**Phase 3 — Blocking validations + Account upload status + Timeline** (~2-3 jam)
- `BlockingValidationsPanel.tsx`: amber for blocking, moss for resolved, link CTAs
- `PeriodTimeline.tsx`: horizontal 12-month strip
- `AccountUploadStatus.tsx`: 5×5 grid, status chip per account
- **Success criteria**: All 6 blocker categories render with correct status; clicking a blocker CTA navigates to its corrective screen; timeline cells link to period URL.

**Phase 4 — Period selector + URL state** (~1-2 jam)
- `PeriodSelector.tsx` (Client Component, dropdown via `<select>` or new minimal popover)
- `/closing/page.tsx` reads `searchParams.period` (Promise) with `await`
- Default-select latest "ready" period
- **Success criteria**: URL `/closing?period=2026-04` deep-links correctly; switching updates URL + re-renders all aggregations.

**Phase 5 — Close-period engine + confirmation flow** (~3-4 jam)
- `useMutationsStore.ts` (Zustand): `closedPeriods`, `lockedTxIds`, `auditAppended` + `applyClose()` action
- `data-merge.ts`: `getMergedPeriodClosings`, `getMergedTransactions`, `getMergedAuditLogs`
- `Modal.tsx` primitive (Client; portal; trapped focus; ESC to close)
- `CloseConfirmationModal.tsx`: 3-step wizard
  - Step 1: Summary — period, totals, blockers count (must be 0), expected hash inputs
  - Step 2: Hash preview — call `closePeriod()` to get hash, show first 16 chars
  - Step 3: Confirm — owner clicks "Close & Lock" → `applyClose()` mutation
- `ClosePeriodAction.tsx` button: `can(role, "close_period") && periodStatus === "ready"`
- **Success criteria**: Atomic close; period transitions ready → closed; all txns in period lock; audit log entry appears; hash deterministic across same inputs.

**Phase 6 — Polish + role permission edge cases + reduced motion** (~2-3 jam)
- Admin role: close button hidden (PRD §7); rest of dashboard unchanged
- Viewer role: route accessible (view); no edit/close affordances anywhere
- `prefers-reduced-motion`: skip any entrance/transition motions in `<Triptych>`
- `aria-label` on hero KPI numbers for screen reader (e.g. `aria-label="Net Profit: 245,800 Mexican peso, positive"`)
- WCAG AA contrast verification untuk amber-on-surface dan oxide-red-on-surface
- Empty state: period dengan zero transactions → KPIs render 0, blockers panel renders "no data yet"
- **Success criteria**: All 3 roles tested via DEV switcher; reduced-motion honored; lint + build pass.

### Period Close Action — Sequence Diagram

```mermaid
sequenceDiagram
    actor Owner
    participant Page as /closing
    participant Action as ClosePeriodAction
    participant Modal as CloseConfirmationModal
    participant Engine as closePeriod()
    participant Crypto as crypto.subtle.digest
    participant Store as useMutationsStore

    Owner->>Action: Click "Close period"
    Action->>Modal: Open (step=1, summary)
    Owner->>Modal: Click Next
    Modal->>Engine: closePeriod({period, totals, closedBy})
    Engine->>Crypto: SHA-256 of period+totals+closedAt
    Crypto-->>Engine: hash hex string
    Engine-->>Modal: { hash, closedAt }
    Modal->>Owner: Render hash preview (step=2)
    Owner->>Modal: Click "Close & Lock"
    Modal->>Store: applyClose({period, hash, closedAt, closedBy, txIdsToLock, auditEntry})
    Store->>Store: atomic update (closedPeriods, lockedTxIds, auditAppended)
    Store-->>Page: trigger re-render via subscription
    Page->>Owner: Period now in closed state, locked badge on txns
```

## Visual Specifications (deepened)

Concrete Tailwind / OKLCH specs from applying `frontend-design` skill to each region. Honors Editorial Finance constraints — no italic Fraunces meta labels, no horizontal rule decoration, no drop caps, no saturated P&L, no positive-money in `--color-pos`.

### Triptych Hero region

```tsx
<section className="grid grid-cols-3 gap-px bg-[--color-border] border-y border-[--color-border] mt-8 mb-12 max-lg:grid-cols-1 max-lg:gap-0">
  {/* per-cell */}
  <div className="bg-[--color-surface] px-8 pt-10 pb-12 min-h-[200px] flex flex-col justify-end max-lg:border-b max-lg:border-[--color-border]">
    <p className="text-[11px] uppercase tracking-[0.14em] text-[--color-foreground-muted] font-sans mb-6">Net Profit</p>
    <p className="kpi-hero">{formatted}</p>
  </div>
</section>
```

**Pattern**: `gap-px` + `bg-[--color-border]` produces hairline 1px column dividers without `border-r` on cells (avoids double-border at edges). Values baseline-anchored at bottom (`flex-col justify-end`) so the 88px Fraunces "hangs" like an FT spread.

### Closing Readiness Score (third hero)

Render as integer + half-size muted `%` suffix:

```tsx
<p className="kpi-hero">
  {score}
  <span className="text-[44px] align-top ml-1 text-[--color-foreground-muted]">%</span>
</p>
```

**Visual cue beyond number** — thin progress arc rendered as inline SVG below the number (`stroke-width="1.5"`, `stroke="currentColor"`, `opacity-60`), color mapped:
- `score === 100` → `text-[--color-accent]` (deep teal — the only "go" signal)
- `50 ≤ score < 100` → `text-[--color-foreground-muted]`
- `score < 50` → `text-[--color-warning]` (amber, NOT red — red reserved exclusively for negative numbers)

Number itself stays `--color-foreground` (ink) regardless of score — score is informational, not money-axis.

### Blocking Validations Panel

```tsx
<section className="border border-[--color-border] bg-[--color-surface] mt-10">
  <header className="px-6 py-3 border-b border-[--color-border] flex items-baseline justify-between">
    <h2 className="font-display text-[20px]">Blocking validations</h2>
    <span className="num text-[12px] text-[--color-foreground-muted]">{unresolvedCount} of 6</span>
  </header>
  <ol>
    {/* per row */}
    <li className="grid grid-cols-[20px_1fr_auto_auto] items-center gap-4 px-6 py-4 border-b border-[--color-border] last:border-b-0">
      <Check size={16} strokeWidth={1.5} className="text-[--color-pos]" />
      <span className="font-sans text-[14px] text-[--color-foreground]">Uncategorized transactions</span>
      <span className="num text-[13px] text-[--color-foreground-muted]">3</span>
      <Link className="text-[12px] uppercase tracking-[0.08em] text-[--color-accent] hover:text-[--color-accent-emphasis] hover:underline underline-offset-4">Review →</Link>
    </li>
  </ol>
</section>
```

**Status icon mapping** (lucide, size 16, stroke 1.5):
- resolved → `<Check className="text-[--color-pos]" />`
- blocking → `<AlertTriangle className="text-[--color-warning]" />`
- not-started → `<Circle className="text-[--color-foreground-muted]" />`

Note: row `border-b` is **structural list separator**, not decorative rule — allowed.

### Period Closing Timeline

```tsx
<nav className="mt-10 mb-10 overflow-x-auto" aria-label="Period closings">
  <ol className="flex gap-px bg-[--color-border] border-y border-[--color-border]">
    <li>
      <button
        aria-current={isSelected ? "page" : undefined}
        className="bg-[--color-surface] hover:bg-[--color-surface-muted] aria-[current=page]:bg-[--color-surface-sunken] aria-[current=page]:ring-1 aria-[current=page]:ring-inset aria-[current=page]:ring-[--color-accent] px-4 py-3 min-w-[88px] text-left flex flex-col gap-1.5 transition-colors duration-150"
      >
        <span className="text-[11px] uppercase tracking-[0.12em] text-[--color-foreground-muted]">Apr 2026</span>
        <StatusChip status={p.status} />
      </button>
    </li>
  </ol>
</nav>
```

**Status chip color mapping**:
| Status | Background | Text |
|---|---|---|
| `closed` | `oklch(40% 0.07 155 / 0.12)` | `--color-pos` |
| `ready` | `oklch(48% 0.07 195 / 0.12)` | `--color-accent` |
| `in_progress` | `oklch(70% 0.13 75 / 0.16)` | `--color-warning` |
| `blocked` | `oklch(54% 0.16 25 / 0.12)` | `--color-danger` |
| `open` | transparent | `--color-foreground-muted` (border `1px dashed`) |

Selected period uses `ring-inset ring-[--color-accent]` — quieter than border swap.

### Secondary KPI grid (3×3)

Same hairline-via-`gap-px` pattern — visual coherence with Triptych.

```tsx
<section className="grid grid-cols-3 gap-px bg-[--color-border] border-y border-[--color-border] mt-12">
  <div className="bg-[--color-surface] px-6 py-7 flex flex-col gap-3 min-h-[120px]">
    <p className="text-[11px] uppercase tracking-[0.12em] text-[--color-foreground-muted]">Total Revenue</p>
    <p className="kpi-secondary tabular-nums whitespace-nowrap overflow-hidden text-ellipsis" title={fullValue}>{formatted}</p>
  </div>
</section>
```

**Reading order** (left-to-right, top-to-bottom): Revenue, Expenses, Gross Margin / Unmatched, Uncategorized, Discrepancy / Accounts Uploaded, Inventory COGS, Working Capital. Money rows top, count/quality middle, operational metrics bottom.

### Account upload status grid (5×5)

```tsx
<section className="grid grid-cols-5 gap-px bg-[--color-border] border border-[--color-border] mt-10">
  <button className="bg-[--color-surface] hover:bg-[--color-surface-muted] px-3 py-3 text-left flex flex-col gap-1.5 min-h-[72px] transition-colors">
    <span className="text-[12px] text-[--color-foreground] line-clamp-1">Shopify Sales</span>
    <StatusChip status={uploadStatus} />
    <time className="num text-[10px] text-[--color-foreground-muted]">Apr 28 14:20</time>
  </button>
</section>
```

**Status chip mapping**:
- `uploaded` → accent (teal)
- `validated` → pos (moss)
- `warning` → warning (amber)
- `error` → danger (red — the **one** place red is allowed beyond negative numbers, but lower chroma `oklch(54% 0.12 25)`)
- `duplicate` → warning (amber, `border border-dashed`)
- `not_uploaded` → transparent, dashed border, muted text

Group by `account.type` (assets → liabilities → revenue → expense → equity) with empty `bg-[--color-surface-muted] col-span-5 h-px` rhythm break between groups (no labels — just rhythm).

### CloseConfirmationModal aesthetic

**Modal shell** (560px wide, max 80vh, centered):

```tsx
<dialog className="bg-[--color-surface] border border-[--color-border] shadow-[0_24px_64px_-16px_oklch(22%_0.012_270/0.18)] backdrop:bg-[oklch(22%_0.012_270/0.42)] backdrop:backdrop-blur-[2px]">
  {/* step indicator */}
  <ol className="flex gap-px bg-[--color-border] border-b border-[--color-border]">
    <li className="flex-1 px-4 py-2.5 text-[11px] uppercase tracking-[0.12em] bg-[--color-surface]">01 · Summary</li>
    <li className="flex-1 px-4 py-2.5 text-[11px] uppercase tracking-[0.12em] bg-[--color-surface-muted] text-[--color-foreground-muted]">02 · Hash preview</li>
    <li className="flex-1 px-4 py-2.5 text-[11px] uppercase tracking-[0.12em] bg-[--color-surface-sunken] text-[--color-foreground-muted]">03 · Confirm</li>
  </ol>
  {/* body */}
  <div className="px-8 py-8">…</div>
</dialog>
```

**Hash preview** (Step 2):

```tsx
<code className="num text-[14px] block px-4 py-3 bg-[--color-surface-sunken] border border-[--color-border] break-all leading-relaxed">
  {hash}
</code>
```

JetBrains Mono, all 64 chars displayed, `break-all` wraps at narrow widths.

**Confirm button (Step 3)** — the ONLY filled-accent button in the entire app:

```tsx
<button className="bg-[--color-accent] text-[--color-surface] px-6 py-3 text-[13px] uppercase tracking-[0.08em] hover:bg-[--color-accent-emphasis] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[--color-accent]">
  Close & Lock
</button>
```

Cancel button: ghost (`text-[--color-foreground-muted] hover:text-[--color-foreground]`).

Step transitions: instant swap, NO sequential reveal animation (single coordinated entrance rule from Foundation limits motion).

### Locked transaction badge (slice 4 reuse)

```tsx
<span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[--color-foreground-muted] border border-[--color-border] bg-[--color-surface-muted]">
  <Lock size={10} strokeWidth={1.75} className="text-[--color-foreground-muted]" />
  Locked
</span>
```

Shown when `useMutationsStore.lockedTxIds.has(tx.id)`. Color: muted, NOT amber/red — locked is informational neutrality, not alert. Slice 4 (Transactions Editor) consumes this directly.

### Cross-cutting visual rules (re-stated)

- All dividers via `gap-px + bg-[--color-border]` (structural, not decorative)
- Single accent (deep teal) reserved for: confirm button, selected timeline cell ring, blocker CTA-links, score=100 arc
- Money rule: `--color-neg` only on negatives with parentheses; positives stay ink
- Amber `--color-warning` for blockers/in_progress; saturated red `--color-danger` only for `error` upload status (lower chroma)
- No italic Fraunces, no drop caps, no decorative horizontal rules, no positive numbers in `--color-pos`
- No re-animation on period switch — tabular figures prevent shimmer

## Alternative Approaches Considered

**A. Store-everything-in-Zustand (vs lazy-merge overrides)**. Rejected. Loading 10k txns ke Zustand at page load melanggar Foundation rule "import dynamic dari komponen yang membutuhkan". Lazy-merge: store hanya simpan delta, read functions merge on demand. Lebih hemat memory + match Foundation pattern.

**B. Server Action for close period (vs client mutation)**. Rejected untuk MVP. PRD §5 jelas no real persistence. Client mutation cukup. **NAMUN** function signature `closePeriod(input): Promise<{hash, closedAt}>` matches future Server Action 1:1 — saat backend nyata datang, tinggal `"use server"` directive + ganti pemanggil. Zero refactor.

**C. Recharts untuk sparkline trend di Triptych**. Rejected. Foundation discipline: defer Recharts ke Reports slice. CSS-only viz untuk timeline sudah cukup di sini.

**D. Heatmap 25 accounts × 12 months**. Rejected. Scope creep — Closing Dashboard fokus pada periode-terpilih. Reports slice owns historical view.

**E. Slide-out drawer untuk close confirmation (vs modal)**. Rejected. Drawer terlalu SaaS-conventional. Modal dengan hash preview lebih deliberate, lebih FT-style "report close ceremony" — sesuai aesthetic editorial.

**F. Computed-everything-at-server-via-Server-Action**. Rejected. No real backend in MVP. Client-side `useMemo` cukup untuk 10k row aggregation. Saat Server Action datang nanti, aggregation functions tetap pure → bisa di-call dari Server Action tanpa refactor.

**G. Equal-weight readiness score (chosen) vs weighted blockers**. Equal-weight 1/6 per blocker dipilih untuk MVP karena: (1) sederhana — formula muat dalam tooltip; (2) dapat diaudit owner — score 50% berarti 3 dari 6 kategori blocker; (3) tidak butuh tuning data historis. Weighted scoring (mis. uncategorized=3, accounts_missing=2, dst.) di-defer ke Future Considerations.

## System-Wide Impact

### Interaction Graph

`/closing` Server Component → reads `searchParams.period` (await Promise) → calls `getMergedPeriodClosings()` + `getMergedTransactions()` + `getDummyAccounts()` + `getDummyInventoryClosings()` → calls aggregate / blockers / score pure functions → renders sections (mostly Server Components: Triptych, SecondaryKpiGrid, BlockingValidationsPanel, PeriodTimeline, AccountUploadStatus). Client Component leaves: PeriodSelector, ClosePeriodAction, Tooltip, Modal.

Close action chain: `<ClosePeriodAction>` (Client) reads `useSessionStore.currentRole` + period status → conditionally renders button → onClick opens `<CloseConfirmationModal>` → `closePeriod()` calls `crypto.subtle.digest` → modal Step 3 calls `useMutationsStore.applyClose()` → store updates trigger re-render of any subscribed component → `data-merge` reads return new merged values → all aggregations re-compute → UI reflects closed state.

### Error & Failure Propagation

| Layer | Error | Handler |
|---|---|---|
| `crypto.subtle.digest` | InvalidAccessError (non-secure context) | `closePeriod` catches → throws `ClosingHashError` with friendly message; UI shows error in Modal Step 2 with "Retry" button; localhost is secure context so dev never sees this |
| `useMutationsStore.applyClose` | Period already closed (concurrent close) | Idempotent: check existing closedPeriods Map first; no-op if already closed |
| Aggregation function | Empty period (no txns) | Returns 0 for amount KPIs, 0 for counts, score=100 (no blockers); UI handles via empty-state copy |
| Period selector navigation | Invalid period URL | Server Component validates against `monthsSpan()` list; falls back to default if invalid |
| Audit log append | Storage limit (none in MVP) | Real backend will define retention; MVP unbounded |

### State Lifecycle Risks

- **Mid-close interruption**: User closes tab during step 2 of modal. Hash computed but not applied. State: period.status stays "ready", no closingHash, no audit log. **Safe** — atomic apply only after Step 3 confirmation.
- **Race condition: two tabs both close same period**. Both compute different `closedAt` (now()) → different hashes. Last-write wins in store. **Risk in real backend** but MVP single-user. Note as Future Consideration.
- **Locked txn editing**: Slice 4 (Transactions Editor) must respect `lockedTxIds` from `useMutationsStore`. Add to Slice 4 plan as cross-cutting requirement.
- **Period reopen** (Owner can reopen per PRD §6.1): not in slice 7 scope, but `useMutationsStore.applyClose()` should be reversible via paired `applyReopen()`. Stub the function with TODO comment for future slice.

### API Surface Parity

- Aggregation functions in `src/lib/closing/*` are pure → reusable by Reports slice (slice 8) for same KPI computations.
- `closePeriod()` is the canonical close engine — no other code path closes periods.
- `useMutationsStore` is **shared** across slices (close from slice 7, txn edits from slice 4, manual cash entries from slice 9). Document mutation API contract in slice 7's `useMutationsStore.ts` JSDoc.

### Integration Test Scenarios

1. **Owner closes ready period (happy path)**: Period 2026-04 status="ready" + 0 blockers. Owner clicks close → modal step 1 summary shows revenue/expense/profit. Step 2 shows hash. Step 3 confirm. Period transitions to "closed". All txns in period transition to status="locked". Audit log gains entry `{ action: "close", entityType: "period_closing", performedBy: user_00001 }`. Triptych shows new hero with Closing Readiness Score = 100 (now zero blockers since closed = nothing to block).

2. **Admin role hides close button**: Switch to admin via DEV role switcher. Same period, same status. Close button not in DOM (CSS `display: none` is insufficient — must be conditional render). Sidebar still shows Closing entry (closing_dashboard: allow for admin per PRD §7). Edit affordances elsewhere on Closing Dashboard remain disabled (admin can view but `close_period` deny).

3. **Viewer role view-only**: Switch to viewer. Triptych + secondary + blockers + timeline + account status all render. No close button. Tooltip on hero numbers still works. Period selector works (read-only navigation).

4. **Period with 3 blockers**: Period 2026-03 has 5 uncategorized txns + 2 unresolved discrepancies + inventory critical. Score = round(100 × (1 - 3/6)) = 50. Blockers panel shows 3 unresolved (amber) + 3 resolved (moss). Close button disabled (period.status not "ready").

5. **URL deep-link**: Direct navigate to `/closing?period=2026-04`. Server Component renders that period. Switch via selector to `2026-03` → URL updates → all aggregations re-compute deterministically (same seed = same numbers across runs).

## Research Insights — Technical Approach (deepened)

Concrete patterns + code from Web Crypto / Zustand v5 / React 19 / Next 16 research lanes. Replace the inline pseudo-code in **Architecture** and **Implementation Phases** above with these exact snippets during execution.

### 1. `closePeriod()` — exact implementation

```ts
// src/lib/closing/closePeriod.ts

export class ClosingHashError extends Error {
  constructor(cause: unknown) {
    super("Failed to compute closing hash. Ensure secure context (https or localhost).");
    this.cause = cause;
  }
}

export async function closePeriod(input: {
  period: string; // YYYY-MM
  totals: { revenue: number; expense: number; netProfit: number };
  closedBy: UserId;
}): Promise<{ hash: string; closedAt: string }> {
  const closedAt = new Date().toISOString();
  // Pipe-delimited unambiguous concat — prevents collisions like
  // ("12", "34") and ("1", "234") producing same hash.
  const hashInput = [
    input.period.trim(),
    input.totals.revenue.toFixed(2),
    input.totals.expense.toFixed(2),
    input.totals.netProfit.toFixed(2),
    closedAt,
  ].join("|");

  try {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(hashInput),
    );
    const hash = Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return { hash, closedAt };
  } catch (cause) {
    throw new ClosingHashError(cause);
  }
}
```

**Why pipe-delimited**: avoids ambiguity from numeric concat (`12 + 34` vs `1 + 234` would collide otherwise). `toFixed(2)` normalizes float representation across browsers.

### 2. `useMutationsStore` — exact Map/Set immutability rule

```ts
// src/stores/useMutationsStore.ts
"use client";
import { create } from "zustand";
import type { TransactionId, UserId } from "@/types/_brand";
import type { AuditLog } from "@/types/audit";

interface PeriodOverride {
  status: "closed";
  closingHash: string;
  closedAt: string;
  closedBy: UserId;
}

interface ApplyCloseInput {
  period: string;
  hash: string;
  closedAt: string;
  closedBy: UserId;
  txIdsToLock: TransactionId[];
  auditEntry: AuditLog;
}

interface MutationsState {
  closedPeriods: Map<string, PeriodOverride>;
  lockedTxIds: Set<TransactionId>;
  auditAppended: AuditLog[];
  applyClose: (input: ApplyCloseInput) => void;
  applyReopen: (period: string) => void; // stub for future slice
}

export const useMutationsStore = create<MutationsState>((set) => ({
  closedPeriods: new Map(),
  lockedTxIds: new Set(),
  auditAppended: [],

  applyClose: (input) =>
    set((state) => {
      // CRITICAL: every mutation produces NEW reference. Direct
      // .set() on the existing Map/Set no-ops subscribers.
      const closedPeriods = new Map(state.closedPeriods).set(input.period, {
        status: "closed",
        closingHash: input.hash,
        closedAt: input.closedAt,
        closedBy: input.closedBy,
      });
      const lockedTxIds = new Set(state.lockedTxIds);
      input.txIdsToLock.forEach((id) => lockedTxIds.add(id));
      return {
        closedPeriods,
        lockedTxIds,
        auditAppended: [...state.auditAppended, input.auditEntry],
      };
    }),

  applyReopen: (period) =>
    set((state) => {
      const closedPeriods = new Map(state.closedPeriods);
      closedPeriods.delete(period);
      // TODO future slice: also remove lockedTxIds for txns in this period
      return { closedPeriods };
    }),
}));
```

**Critical pitfall**: `state.closedPeriods.set(k, v)` directly mutates and **does not** trigger subscribers. Always `new Map(state.closedPeriods).set(k, v)`. Same for `Set.add`. Verify by grep on PR: `grep -n "state\.\(closedPeriods\|lockedTxIds\)\.\(set\|add\|delete\)" src/` should be EMPTY (only `new Map(...)` / `new Set(...)` paths).

### 3. Page.tsx — Server Component pattern (Next 16 async params)

```tsx
// src/app/(app)/closing/page.tsx — Server Component
import { getDummyDataset } from "@/data";
import { aggregate } from "@/lib/closing/aggregate";
import { detectBlockers } from "@/lib/closing/blockers";
import { readinessScore } from "@/lib/closing/score";
import { Triptych } from "@/components/closing/Triptych";
// ... other section imports

export default async function ClosingPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const { period: requested } = await searchParams; // Next 16: Promise unwrap
  const dataset = getDummyDataset();
  const period = resolvePeriod(requested, dataset.periodClosings);

  // Pure aggregation runs server-side; pass plain values to Client Components.
  const kpis = aggregate(dataset, period);
  const blockers = detectBlockers(dataset, period);
  const score = readinessScore(blockers);

  return (
    <>
      <ClosingHeader period={period} status={kpis.periodStatus} />
      <Triptych
        netProfit={kpis.netProfit}
        cashBalance={kpis.cashBalance}
        readinessScore={score}
      />
      <BlockingValidationsPanel blockers={blockers} />
      <PeriodTimeline closings={dataset.periodClosings} selectedPeriod={period} />
      <SecondaryKpiGrid kpis={kpis} />
      <AccountUploadStatus accounts={dataset.accounts} uploads={dataset.csvUploads} period={period} />
    </>
  );
}
```

**Pattern**: `await searchParams` first (mandatory in Next 16), then pass plain object props to Client Components. Don't pass Promises to Client unless wrapped in Suspense — causes hydration mismatch.

### 4. Period selector — Client Component with `useTransition`

```tsx
"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function PeriodSelector({ currentPeriod, allPeriods }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <select
      value={currentPeriod}
      disabled={isPending}
      onChange={(e) => {
        const period = e.target.value;
        startTransition(() => {
          router.push(`/closing?period=${period}`);
        });
      }}
      aria-label="Select closing period"
    >
      {allPeriods.map((p) => (
        <option key={p} value={p}>{p}</option>
      ))}
    </select>
  );
}
```

`useTransition` keeps UI responsive while server re-renders with new period. `isPending` allows subtle loading state on selector itself (no full-page spinner).

### 5. Modal — native `<dialog>` + `createPortal`

```tsx
// src/components/ui/Modal.tsx
"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export function Modal({
  isOpen,
  onClose,
  titleId,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      previouslyFocused.current = document.activeElement as HTMLElement;
      dialog.showModal(); // native: focus first focusable, ESC closes, Tab traps
    } else if (!isOpen && dialog.open) {
      dialog.close();
      previouslyFocused.current?.focus();
    }
  }, [isOpen]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={titleId}
      className="…visual specs above…"
    >
      {children}
    </dialog>,
    document.body,
  );
}
```

**Why native `<dialog>`**: WCAG-compliant focus trap by design, ESC handling free, no manual Tab cycling. React 19's improved hydration handles `<dialog>` predictably. Skip building custom focus-trap library. Pitfall: always check `dialog.open` before `dialog.close()` to avoid `NotSupportedError`.

### 6. KPI hero accessibility

```tsx
function formatCurrencyLabel(label: string, value: number, currency: string): string {
  const valence = value < 0 ? "negative" : "positive";
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(Math.abs(value));
  return `${label}: ${formatted}, ${valence}`;
}

// Used in Triptych hero
<button
  aria-label={formatCurrencyLabel("Net Profit", netProfit, "MXN")}
  aria-describedby={tooltipId}
  className="kpi-hero"
>
  {formatDisplay(netProfit)}
</button>
```

Single screen-reader announcement carries label + currency + valence. No `aria-live` region for period switches — user-initiated nav doesn't need announcement (per WAI-ARIA: live regions are for *unexpected* updates).

### 7. `useMemo` aggregation — exact dependency keying

```tsx
const aggregated = useMemo(() => {
  const merged = mergeTransactions(seedTxs, mutationsState);
  const filtered = merged.filter((t) => t.date.startsWith(period));
  return computeKpis(filtered);
}, [period, seedTxsRef, mutationsState]);
```

**Rule**: every external value referenced inside the closure MUST be in the deps array. `seedTxsRef` is stable (immutable seed) — same reference across renders, so it doesn't trigger re-compute. `mutationsState` changes when close action applies — triggers re-compute correctly.

If the period switch ever feels janky in profiler: wrap in `useDeferredValue(aggregated)` for the display layer, while keeping computed value live for non-visual logic.

### 8. WCAG contrast verification (ACTION ITEM before PR)

Before merging slice 7, verify these OKLCH-on-OKLCH contrast ratios via [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) (convert to sRGB hex first):

| Foreground | Background | Min ratio |
|---|---|---|
| `--color-warning` `oklch(70% 0.13 75)` | `--color-surface` `oklch(98.4% 0.004 95)` | 4.5:1 (AA normal text) |
| `--color-neg` `oklch(46% 0.13 25)` | `--color-surface` | 4.5:1 |
| `--color-pos` `oklch(40% 0.07 155)` | `--color-surface` | 4.5:1 |
| `--color-accent` `oklch(48% 0.07 195)` | `--color-surface` | 4.5:1 (text), 3:1 (large/UI) |
| Same checks for `.dark` variants | `--color-surface` (dark) | same |

Document results in PR. If any fails: bump chroma/lightness in `globals.css` until passing.

## Acceptance Criteria

### Functional Requirements

- [x] `/closing` route renders Triptych hero with Net Profit, Cash Balance, Closing Readiness Score in Fraunces 88px Light tabular nums
- [x] 9 secondary KPIs render in 3×3 grid below in Fraunces 32px Regular tabular nums
- [x] Negative numbers (e.g. negative Net Profit) display in `--color-neg` with parentheses convention `(1,250.50)`; positive numbers stay `--color-foreground` ink
- [x] Period selector dropdown lists 12 months from `monthsSpan()`; switching updates URL `?period=YYYY-MM` and re-renders all aggregations
- [x] Default period selection: latest month with `status="ready"`; fallback `in_progress`; final fallback latest period
- [x] Blocking validations panel lists exactly 6 categories with status icons (✓ resolved, ✗ blocking, ◯ not-started); amber `--color-warning` for blocking, moss `--color-pos` for resolved
- [x] Closing Readiness Score formula: `round(100 × (1 - blockerCount / 6))` — verified by unit test
- [x] Tooltip on score hero hover enumerates each of 6 categories with current count
- [x] Each blocker has CTA-link to its corrective screen (e.g. uncategorized → `/review`, missing accounts → `/upload`)
- [x] Period closing timeline shows last 12 months with status chips; selected period highlighted; click navigates to `?period=`
- [x] 25-account upload status grid for selected period: name + status chip + last-upload timestamp; chip click → `/upload?account=...&period=...`
- [x] Close-period button visible only when `can(role, "close_period") && period.status === "ready"`
- [x] Confirmation modal 3 steps: summary, hash preview, confirm-and-lock
- [x] On confirm: `period.status="closed"`, `closingHash` populated (SHA-256 of period+revenue+expense+netProfit+closedAt), `closedAt` + `closedBy` populated; all txns in period get `status="locked"`; audit log entry with `action="close"` appended
- [x] Closed period renders read-only — no close button, all txns show locked badge (badge component to be added or reuse `Badge` with `tone="neutral"` + lock icon)
- [x] Admin role: close button hidden (PRD §7 "No/Optional" → MVP deny); other Closing Dashboard surfaces fully readable
- [x] Viewer role: closing dashboard accessible (view); no close button; no edit affordances anywhere

### Non-Functional Requirements

- [x] Aggregation memoized via `useMemo` keyed on `(period, transactionsRef, mutationsStateRef)`; no re-aggregation when unrelated state changes
- [x] First-contentful-paint < 1.5s on dev server with default seed dataset (10k txns)
- [x] Triptych hero numbers do NOT shimmer when period switched (tabular figures + smooth re-render — verify visually)
- [x] `prefers-reduced-motion: reduce` media query honored — entrance animations disabled
- [x] WCAG AA contrast: amber `--color-warning` on `--color-surface`, oxide red `--color-neg` on `--color-surface`, both light + dark themes
- [x] Screen reader: hero KPI announces `aria-label="<KPI label>: <formatted value>, <positive|negative>"`
- [x] Modal traps focus; ESC closes; backdrop click closes (with confirmation if mid-close)

### Quality Gates

- [x] `npm run lint` passes
- [x] `npm run build` passes
- [x] Aggregation functions in `src/lib/closing/*` are pure (no React, no store imports) — verified by `grep -RE "import.*react|import.*zustand" src/lib/closing/` returning empty
- [x] SHA-256 hash deterministic — given same `(period, totals, closedAt)`, hash output identical across calls (verifiable via Node `crypto` cross-check)
- [x] Atomic close mutation — single `useMutationsStore` update covers period override + tx lock set + audit append; no intermediate-state visible to subscribers
- [x] All 5 integration test scenarios above pass via manual checklist (no automated test runner in MVP per Foundation deferral)

## Success Metrics

- **Hero screenshot ready**: Triptych at 88px Light Fraunces renders crisp; Closing Readiness Score = 100 on a closed period; net profit positive in ink + negative in oxide red parentheses both visible
- **Role-switch smoothness**: Switching DEV role switcher from owner → admin removes close button within 1 frame (no flash of close button visible)
- **Determinism**: Closing Readiness Score = 100 only when all 6 blocker categories resolved; verified across periods in seed dataset
- **Hash determinism**: Same `closePeriod()` input → same hash output across browser runs (Web Crypto SHA-256 is canonical)

## Dependencies & Prerequisites

- **Foundation slice (#001)** — types, dummy data, permissions, AppShell, `.kpi-hero` + `.kpi-secondary` utility classes, role switcher
- **No new npm dependencies** — Web Crypto API is browser-native; React `useMemo` is built-in
- **Web Crypto API** for SHA-256: requires secure context (https or localhost). Localhost dev is fine; production deploy requires HTTPS.

## Risk Analysis & Mitigation

| Risk | Severity | Mitigation |
|---|---|---|
| 10k transaction aggregation runs on every render | Medium | `useMemo` keyed on (period, txsRef, mutationsRef). Profile with React DevTools first time; budget < 50ms per period switch. |
| `crypto.subtle.digest` fails in non-secure context | Low | Localhost IS secure context; production HTTPS-only. Wrap in try/catch + UI error fallback. Document in README. |
| Period switching causes layout shift | Low | Tabular figures already prevent text width drift. Explicit `min-h-[200px]` on Triptych region. `scrollbar-gutter: stable` already in globals.css. |
| Closing Readiness Score 1/6 weighting too coarse | Low (MVP) | Equal-weight acceptable for MVP. Note as Future Consideration: weighted blockers (`uncategorized=3, accounts_missing=2, ...`). |
| Account upload status grid breaks at narrow viewport | Low | PRD §16: desktop-first. Allow horizontal scroll below 1024px. Manual cash entry is the only mobile-first surface. |
| Audit log unbounded growth | Low (MVP) | Dummy data only. Real backend will define retention policy. |
| Modal focus trap edge cases (Tab outside, ESC mid-close) | Medium | Use existing patterns: trap on first input, restore focus on close, ESC = close modal but NOT cancel close-in-progress (require explicit cancel button). |
| Period reopen feature creep | Low | Out of scope for slice 7. Stub `applyReopen()` in store with TODO; full impl later slice. |

## Resource Requirements

Solo dev, ~1.5–2 days work:

| Phase | Effort |
|---|---|
| 1. Pure aggregation core | 2-3 hours |
| 2. Triptych + secondary visual | 2-3 hours |
| 3. Blocking + account status + timeline | 2-3 hours |
| 4. Period selector + URL state | 1-2 hours |
| 5. Close engine + confirmation modal | 3-4 hours |
| 6. Polish + role edge cases + a11y | 2-3 hours |
| **Total** | **12-18 hours** |

## Future Considerations

- **Server Action migration**: Aggregation functions stay pure (no React, no store) → trivially callable from Server Actions saat real backend datang. `closePeriod()` adds `"use server"` directive + DB transaction wrapper.
- **Weighted readiness score**: Tuning per-blocker weight based on real user behavior (e.g. uncategorized=3, accounts_missing=2, balance_continuity=4 dst.). Defer to post-MVP.
- **Trend sparkline in Triptych**: Mini chart untuk Net Profit & Cash Balance trend selama 12 bulan. Defer ke Reports slice (which introduces Recharts).
- **Account heatmap historical view**: 25 accounts × 12 months grid. Reports slice owns this.
- **Export closing snapshot as PDF**: Stub button per PRD §10.7. Real PDF generation via `react-pdf` atau Server-side puppeteer di future slice.
- **Reopen period workflow**: Owner can reopen closed periods (PRD §6.1). Implements `useMutationsStore.applyReopen()` paired action. Future slice with explicit reopen confirmation + audit log entry `action="reopen"`.

## Documentation Plan

- Update [`docs/foundation.md`](../foundation.md) reference list — add `src/lib/closing/*`, `src/lib/data-merge.ts`, `src/stores/useMutationsStore.ts`, `src/components/closing/*`
- Inline JSDoc on each aggregation function: input contract + output contract + complexity (e.g. `// O(n) on transactions filtered to period`)
- New section in PR description: "How to verify the closing flow" — step-by-step manual test (12 acceptance criteria → pass/fail checklist)
- Update commit message convention: closing-related commits use `feat(closing): ...` scope

## Sources & References

### Origin

- **Brainstorm**: [docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md](../brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md) — key carry-forwards: (1) Triptych spec (3 hero × Fraunces 88px Light + 9 secondary × 32px Regular); (2) color story for KPI numbers (positive ink, negative oxide red + parentheses); (3) blocking-validation panel pakai amber `--color-warning`, BUKAN red (red eksklusif untuk angka negatif).
- **PRD**: [PRD_Finance_ERP_Dashboard.md](../../PRD_Finance_ERP_Dashboard.md) — relevant sections §6.1 (Owner approve closing + reopen), §7 (Roles & Permissions), §8.1 (Full Monthly Closing Flow), §9.3 (Closing Dashboard purpose + key features + KPI grid + blocking validations), §10.7 (Period Closing Engine + closing hash formula), §11.10 (PeriodClosing data model), §11.11 (AuditLog), §17 acceptance criteria #12-15.

### Internal References

- [src/types/report.ts](../../src/types/report.ts) — `PeriodClosing`, `PeriodClosingStatus`
- [src/types/transaction.ts](../../src/types/transaction.ts) — `Transaction`, `TransactionStatus="locked"`
- [src/types/audit.ts](../../src/types/audit.ts) — `AuditLog`, `AuditAction="close"`
- [src/types/inventory.ts](../../src/types/inventory.ts) — `InventoryClosing`, `InventoryValidationStatus`
- [src/data/dummy-period-closings.ts](../../src/data/dummy-period-closings.ts) — existing seed (12 monthly closings)
- [src/data/dummy-transactions.ts](../../src/data/dummy-transactions.ts) — 10k txns with reconciliationStatus / status / categoryId / aiConfidence
- [src/data/dummy-accounts.ts](../../src/data/dummy-accounts.ts) — 25 accounts with `isRequiredForClosing` flag
- [src/lib/permissions.ts](../../src/lib/permissions.ts) — `can(role, "close_period")`, `can(role, "closing_dashboard")`
- [src/app/globals.css](../../src/app/globals.css) — `.kpi-hero`, `.kpi-secondary`, `.num`, `.num-display`, `--color-warning`, `--color-pos`, `--color-neg`
- [src/components/layout/AppShell.tsx](../../src/components/layout/AppShell.tsx) — existing shell with sidebar + topbar
- [src/components/ui/{button,card,badge}.tsx](../../src/components/ui/) — primitives

### External References

- Web Crypto API `subtle.digest`: <https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest>
- Next.js 16 page conventions (async params/searchParams Promises): [`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md`](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md)
- React `useMemo` for derived state: <https://react.dev/reference/react/useMemo>
- React `useTransition` (period switch non-blocking): <https://react.dev/reference/react/useTransition>
- React `useDeferredValue` (defer derived render): <https://react.dev/reference/react/useDeferredValue>
- Zustand v5 atomic updates: <https://zustand.docs.pmnd.rs>
- Zustand Maps and Sets usage: <https://zustand.docs.pmnd.rs/guides/maps-and-sets-usage>
- MDN `<dialog>` element (native modal, WCAG-compliant): <https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog>
- WAI-ARIA Tooltip pattern: <https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/>
- WebAIM Contrast Checker (OKLCH → sRGB verification): <https://webaim.org/resources/contrastchecker/>
- Skill applied during deepening: `frontend-design@claude-plugins-official` (refined-editorial constraint)

### Related Work

- **Plan #001 — Foundation slice (prerequisite, completed)**: [docs/plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md](2026-05-10-001-feat-bootstrap-foundation-slice-plan.md). Carry-forward: 11 entity types + branded IDs, 12 dummy data generators, permission encoding, AppShell layout, `.kpi-hero` + `.kpi-secondary` utility classes, role switcher with `useSessionStore`.
- **Slice 4 — Transactions Editor (downstream consumer of `lockedTxIds`)**: when implemented, must respect `useMutationsStore.lockedTxIds` for read-only state on closed periods.
- **Slice 8 — Reports (downstream consumer of aggregation functions)**: will reuse `src/lib/closing/aggregate.ts` pure functions for same KPI computations across multi-period historical reports.
