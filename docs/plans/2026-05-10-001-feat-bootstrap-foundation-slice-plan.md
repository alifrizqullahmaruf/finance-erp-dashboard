---
title: Bootstrap Foundation Slice — types, dummy data, layout, role switcher
type: feat
status: completed
date: 2026-05-10
origin:
  - PRD_Finance_ERP_Dashboard.md
  - docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md
---

# Bootstrap Foundation Slice — types, dummy data, layout, role switcher

## Enhancement Summary

**Deepened on:** 2026-05-10 (ultrathink + `/deepen-plan`)

**Research lanes executed in parallel:**
1. Next.js 16 + React 19 + Tailwind v4 patterns — Explore agent reading `node_modules/next/dist/docs/`
2. shadcn/ui v4 setup, Zustand v5 patterns, TanStack & Recharts compatibility — Explore agent (web research)
3. `frontend-design` skill applied to layout shell + role switcher + UI direction — general-purpose agent, locked to *refined editorial / industrial-utilitarian*

**Key improvements vs. original plan:**
1. Next.js 16 deviations surfaced: async `params`/`searchParams` Promises, `next lint` removed, single root layout for sidebar nav (multiple route-group root layouts trigger full HTML reload), `connection()` over `force-dynamic`, ref-as-prop in React 19
2. New **UI Direction** section locks the visual aesthetic: Fraunces + Inter Tight + JetBrains Mono triad, OKLCH color tokens for warm-paper light + ink-blue dark, 240/56px sidebar + 48px topbar grid, single staggered nav-entrance motion, `.num` tabular-figures utility, dashed dev role-switcher chip, accounting-style negative-number convention
3. Zustand v5 multi-domain pattern locked: per-entity stores, `useShallow` for selector subsets, no devtools middleware in MVP, SSR-safe consumption only from Client Components
4. shadcn/ui v4 setup verified: `npx shadcn@latest init` supports Tailwind v4 via `@theme`, but **sidebar component still maturing** — Foundation uses custom `<aside>`+`<nav>` with swap path
5. Recharts compatibility verdict: usable in Next 16 but **must** be wrapped in `'use client'`; defer install to Reports slice

## Overview

Foundation slice adalah prasyarat seluruh fitur ERP. Slice ini membangun *skeleton* aplikasi yang siap menjadi tempat tinggal 9 slice fungsional berikutnya (CSV upload, review queue, transactions editor, closing dashboard, reports, inventory closing, configuration, mobile cash entry, plus engine internal). Tidak ada fitur user-facing yang final di slice ini — yang dihasilkan adalah **kontrak data, generator dummy, kerangka layout dengan navigasi, dan role switcher** sehingga semua slice setelahnya cukup mengisi area kerjanya tanpa membongkar struktur.

Acceptance Criteria PRD §17 yang langsung di-cover slice ini: nomor 27 (semua data dummy), 28 (AI-ready), 29 (backend-ready), 30 (portfolio-ready). Slice lain men-cover kriteria 1–26.

## Problem Statement / Motivation

Saat ini repository hanya berisi boilerplate `create-next-app` (Next.js 16.2.6 + React 19.2.4 + Tailwind v4). Tidak ada types, dummy data, layout aplikasi, navigasi, atau state management. Memulai slice fungsional langsung tanpa fondasi akan menyebabkan:

- Setiap slice mendefinisikan ulang tipe data sendiri → divergensi 11 entitas inti (PRD §11.1–§11.11)
- Setiap slice membuat dummy data ad-hoc → angka di Closing Dashboard tidak konsisten dengan Reports
- Tidak ada kerangka layout → setiap screen dibangun dari nol
- Role switcher (PRD §7) tidak terpasang → permission table tidak bisa dites end-to-end

Foundation slice menyelesaikan keempat masalah di atas sekali jalan.

## Proposed Solution

Bangun lima blok fondasi dalam urutan yang dependent-friendly:

1. **Migrasi struktur folder ke `src/`** sesuai PRD §15 — pindahkan `app/` ke `src/app/`, update `tsconfig.json` path alias `@/*` → `./src/*`. Lakukan sekali di awal sehingga tidak menjadi "rewrite tax" nanti.
2. **Install dependencies dari PRD §14** yang dibutuhkan Foundation: `shadcn/ui` (init + base primitives: button, card, badge, separator, dropdown-menu, sheet, sidebar bila tersedia), `zustand`, `zod`, `clsx`, `lucide-react`, `class-variance-authority`. *Tunda* `recharts`, `@tanstack/react-table`, `@tanstack/react-virtual`, `react-hook-form` ke slice yang membutuhkan agar bundle slim dan tree-shakeable.
3. **Definisikan TypeScript types** untuk 11 entitas data (PRD §11.1–§11.11) di `src/types/`. Satu file per agregat (`user.ts`, `business.ts`, `account.ts`, `transaction.ts`, `report.ts`, `inventory.ts`, `audit.ts`). Tambahkan branded ID types (`type TransactionId = string & { __brand: "TransactionId" }`) untuk mencegah cross-entity ID mix-up — sederhana tapi mahal di slice akhir bila tidak dipasang sekarang.
4. **Tulis dummy data generators** di `src/data/` (PRD §12) sebagai pure functions deterministic — seed-able sehingga test/screenshot stabil. Volume target: 3 users, 1 business, 25 accounts, 10.000 transactions, 30 categories, 40 rules, 100 review-queue items, 50 transfer matches, 12 inventory closings, 100 audit logs. Bisnis dummy: small business yang menjual via Shopify + Amazon + Mercado Libre + PayPal + Mercado Pago + cash.
5. **Layout shell + sidebar nav + role switcher** di `src/app/layout.tsx` (root) dan `src/app/(app)/layout.tsx` (authenticated shell). Sidebar berisi 9 entry navigasi dari PRD §16. Role switcher dropdown (Owner/Admin/Viewer) di top-bar, state di Zustand `useSessionStore`. Permission table PRD §7 di-encode sebagai pure function `can(role, action) → boolean` di `src/lib/permissions.ts` yang akan dipakai semua slice.

### Research Insights — Proposed Solution

**Install commands (verified 2026-05):**

```bash
npm install zustand zod clsx class-variance-authority lucide-react
npx shadcn@latest init   # detects Tailwind v4 from @tailwindcss/postcss in package.json
```

`shadcn` init mendeteksi Tailwind v4 dari `@tailwindcss/postcss` di `package.json` dan men-generate komponen yang mengonsumsi `@theme` block (bukan `:root` CSS variables). Komponen Foundation: `button`, `card`, `badge`, `separator`, `dropdown-menu`, `sheet`. **Sidebar component official belum stable di semua versi** — Foundation pakai custom `<aside>` + `<nav>` dulu, swap ke official saat slice lain matang.

**Migrasi `app/` → `src/app/`:**
- `git mv app src/app`
- Update `tsconfig.json`: `"@/*": ["./src/*"]`
- Tidak ada `tailwind.config.js` (v4 full `@theme` di CSS — sudah benar di state saat ini)
- `npm run dev` harus jalan dan halaman default render sebelum lanjut ke step berikutnya

**References:**
- shadcn Tailwind v4: https://ui.shadcn.com/docs/tailwind-v4
- Zustand slices: https://zustand.docs.pmnd.rs/learn/guides/slices-pattern

## Technical Considerations

**Versi framework yang menyimpang dari training data.** Next.js 16 dan React 19 punya beberapa pola baru (async Server Components default, Server Actions matur, `use()` hook, partial prerendering). AGENTS.md project mengharuskan baca `node_modules/next/dist/docs/` sebelum menulis kode — terapkan ini saat memilih pola navigasi (Link prefetch behavior, Server Actions vs API Routes, route groups syntax). Tailwind v4 juga berbeda dari v3: konfigurasi via `@theme` di CSS, bukan `tailwind.config.js`.

**Migrasi `app/` → `src/app/`.** Lakukan dengan `git mv` agar history terjaga. Update `tsconfig.json` paths, hapus baris `<base href>` jika ada. Verifikasi `next dev` jalan setelah migrasi sebelum lanjut.

**Strategi state.** Zustand domain stores (satu store per entitas), bukan satu giant store. Foundation hanya membuat `useSessionStore` (currentUserId, currentRole, switchRole). Slice berikutnya menambah `useTransactionStore`, `useUploadStore`, dst. Pola ini bersih dan match dengan struktur tabel data.

**Permission encoding.** Permission table PRD §7 di-encode sebagai 2D map `{ role: { feature: 'allow' | 'view' | 'deny' | 'limited' } }` di `src/lib/permissions.ts`. Function `can(role, feature, action?)` return boolean. Slice lain memanggil `can()` di Server Component (untuk akses route) dan Client Component (untuk hide button). Tidak ada middleware route-level di MVP — soft permission cukup untuk dummy data.

**AI-ready architecture (PRD §13).** Foundation pasang interface `AIProvider` di `src/lib/ai/ai-provider.ts` dan `MockAIProvider` di `src/lib/ai/mock-ai-provider.ts`, *belum* OpenAI/Gemini/Groq/Claude implementations. Pola Strategy ini memastikan Categorization Engine slice (slice 4) tinggal swap provider tanpa refactor.

**Visual taste.** PRD §16 minta "modern SaaS finance dashboard, clean, professional, business-oriented, data-table focused". `frontend-design` skill yang baru ter-install akan mendorong ke arah maximalist — Foundation slice secara eksplisit memilih *refined editorial / industrial-utilitarian* untuk konteks finance ERP. Geist fonts default akan di-swap ke triad Fraunces + Inter Tight + JetBrains Mono — detail di section **UI Direction** di bawah.

### Research Insights — Technical Considerations

**Next.js 16 deviations (validates AGENTS.md "this is NOT the Next.js you know"):**

- `params` dan `searchParams` di `page.tsx` adalah **Promise** — wajib `await` atau unwrap dengan `use()`. Ref: `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md`. **Layout TIDAK menerima `searchParams`** — baca di Page, pass via props bila perlu.
- `next lint` **dihapus**. `package.json` saat ini sudah benar dengan `"lint": "eslint"`.
- **Hindari multiple root layouts** — `app/(group-a)/layout.tsx` + `app/(group-b)/layout.tsx` lalu navigasi antar root memicu **full HTML reload** (bukan client-side transition). Sidebar 9-entry harus tinggal di satu hierarki layout. Solusi: `src/app/(app)/layout.tsx` sebagai shell utama, semua 9 fitur di bawahnya.
- React 19 ref-as-prop: `forwardRef` tidak diperlukan lagi. `ref` di-pass langsung sebagai prop.
- `connection()` dari `next/server` menggantikan `export const dynamic = 'force-dynamic'` untuk dynamic rendering.
- Tailwind v4 sudah ter-pasang dengan benar (`@import "tailwindcss"` + `@theme inline` di `globals.css` + `@tailwindcss/postcss` plugin). Custom theme via `@theme { }` block, **bukan** `tailwind.config.js`.

**Zustand v5 patterns (locked):**

```typescript
// src/stores/useSessionStore.ts
import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import type { UserId } from '@/types/user';

type Role = 'owner' | 'admin' | 'viewer';

interface SessionState {
  currentUserId: UserId;
  currentRole: Role;
  switchRole: (role: Role) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  currentUserId: 'user-1' as UserId,
  currentRole: 'owner',
  switchRole: (role) => set({ currentRole: role }),
}));

// Consumer (Client Component only):
const { currentRole, switchRole } = useSessionStore(
  useShallow((s) => ({ currentRole: s.currentRole, switchRole: s.switchRole })),
);
```

Per-entitas stores (one per data domain), bukan single root store. Tidak ada devtools middleware di MVP. SSR-safe rule: store **hanya** di-consume dari Client Component.

**Branded ID types:**

```typescript
// src/types/_brand.ts
type Brand<T, B> = T & { __brand: B };
export type UserId        = Brand<string, 'UserId'>;
export type AccountId     = Brand<string, 'AccountId'>;
export type TransactionId = Brand<string, 'TransactionId'>;
// ... untuk 11 entitas

export const userId        = (s: string): UserId        => s as UserId;
export const accountId     = (s: string): AccountId     => s as AccountId;
export const transactionId = (s: string): TransactionId => s as TransactionId;
```

Branded types mencegah `accountId` di-pass ke fungsi yang mengharapkan `transactionId` — cost compile-time gratis, runtime nol.

**References:**
- Next 16 page conventions: `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md`
- Layout (no searchParams): `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/layout.md`
- Route Groups caveats: `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route-groups.md`
- useSearchParams Suspense: `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md`

## UI Direction (Refined Editorial / Industrial-Utilitarian)

Section ini mengunci estetika visual untuk layout shell dan slice berikutnya. Skill `frontend-design` (baru ter-install) di-apply dengan konstrain *refined minimalism executed with precision* — bukan maximalist. Finance ERP me-reward kebosanan-yang-dapat-dipercaya; chrome ramai dan warna P/L jenuh terlihat amatir di samping QuickBooks/Xero.

### Typography Triad

Ganti default Geist dengan triad domain-fit:

- **Display** (KPI numbers, page titles): **Fraunces** — variable serif dengan optical sizing, baca seperti "annual report" tanpa terasa antik
- **Body / UI** (labels, nav, table cells): **Inter Tight** — lebih rapat dari Inter biasa di 13px, defensible sebagai pengganti karena tighter tracking
- **Monospace** (amounts, IDs, CSV preview, hashes): **JetBrains Mono** — true tabular figures + slashed zero, wajib untuk SHA-256 source UID

```typescript
// src/app/layout.tsx
import { Fraunces, Inter_Tight, JetBrains_Mono } from "next/font/google";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["opsz"] });
const sans    = Inter_Tight({ subsets: ["latin"], variable: "--font-sans" });
const mono    = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });
```

### Color System (Tailwind v4 `@theme`)

Light = warm-neutral paper. Dark = ink-blue substrate (bukan pure black). Aksen tunggal: deep teal. Money colors **muted moss + oxide red**, bukan saturated Bloomberg green/red — pros menolak P/L coloring jenuh saat scan cepat.

```css
@import "tailwindcss";

@theme {
  --color-surface:        oklch(98.4% 0.004 95);
  --color-surface-muted:  oklch(95.6% 0.006 95);
  --color-surface-sunken: oklch(92.8% 0.008 95);
  --color-foreground:        oklch(22% 0.012 270);
  --color-foreground-muted:  oklch(48% 0.012 270);
  --color-border: oklch(88% 0.006 95);
  --color-accent:           oklch(48% 0.07 195);
  --color-accent-emphasis:  oklch(38% 0.09 195);
  --color-success: oklch(52% 0.10 155);
  --color-warning: oklch(70% 0.13 75);
  --color-danger:  oklch(54% 0.16 25);
  --color-pos:     oklch(40% 0.07 155);  /* positive money — muted moss */
  --color-neg:     oklch(46% 0.13 25);   /* negative money — oxide red */

  --font-display: var(--font-display), ui-serif, Georgia, serif;
  --font-sans:    var(--font-sans),    ui-sans-serif, system-ui;
  --font-mono:    var(--font-mono),    ui-monospace, monospace;

  --radius-sm: 2px;  --radius-md: 4px;  --radius-lg: 6px;
}

@layer base {
  .dark {
    --color-surface:         oklch(16% 0.012 250);
    --color-surface-muted:   oklch(20% 0.014 250);
    --color-surface-sunken:  oklch(13% 0.012 250);
    --color-foreground:        oklch(94% 0.006 95);
    --color-foreground-muted:  oklch(68% 0.010 95);
    --color-border: oklch(28% 0.014 250);
    --color-accent: oklch(72% 0.10 195);
    --color-pos:    oklch(72% 0.11 155);
    --color-neg:    oklch(70% 0.14 25);
  }
}
```

### Layout Grid

- **Sidebar:** 240px expanded / 56px collapsed (icon-only). Padding 12px, item height 32px, `text-[13px]`. 1px right border `--color-border`. Toggle state di `useSessionStore` (tidak persisten).
- **Top-bar:** **48px** height — sengaja pendek untuk maksimalkan area tabel. Berisi: breadcrumb (kiri), period selector (tengah-kiri), role switcher chip (kanan), avatar stub (kanan). 1px bottom border.
- **Main:** padding 24px 32px, **tanpa `max-width`** — tabel butuh full viewport. `min-w-0` pada flex children mencegah overflow blowup. Expose `--shell-content-h: calc(100dvh - 48px)` untuk nested scroll containers. `scrollbar-gutter: stable` reserves 4px gutter (mencegah layout shift saat scrollbar muncul).

### KPI Hero Treatment — Triptych

Signature element yang membuat dashboard recognizable dalam 2 detik di portfolio screenshot (lihat brainstorm: [docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md](../brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md) Decision 2 & 3).

**3 hero KPI** di-render dalam Fraunces **88px weight 300 (Light)**, optical-size aktif, tabular nums:

- Net Profit
- Cash Balance
- Closing Readiness Score

**9 secondary KPI** di Fraunces 32px weight 400 (Regular), tabular nums:

- Total Revenue, Total Expenses, Unmatched Transactions, Uncategorized Transactions, Discrepancy Amount, Accounts Uploaded, Inventory COGS, Gross Margin, Working Capital

**Layout**: 3-column hero row di top section Closing Dashboard, lalu 3×3 grid sekunder di bawah. Foundation slice menyiapkan **utility class** + **typography stack** sehingga slice 7 (Closing Dashboard) tinggal apply tanpa redefining.

```css
@layer utilities {
  .kpi-hero {
    font-family: var(--font-display);
    font-size: 88px;
    font-weight: 300;
    line-height: 1;
    font-optical-sizing: auto;
    font-variant-numeric: tabular-nums lining-nums;
    letter-spacing: -0.02em;
  }
  .kpi-secondary {
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 400;
    line-height: 1.1;
    font-optical-sizing: auto;
    font-variant-numeric: tabular-nums lining-nums;
  }
}
```

Cascading impact ke slice lain:
- **Slice 7 (Closing Dashboard)**: triptych di hero — full implementation
- **Slice 8 (Reports)**: setiap sub-report opening pakai `.kpi-hero` untuk satu angka utama
- **Slice 6 (Inventory Closing)**: COGS hasil pakai `.kpi-secondary` (mid-tier — bukan halaman utama)
- **Slice 4 (Transactions Editor)**: TIDAK pakai `.kpi-hero`/`.kpi-secondary` (table density takes precedence — pakai `.num` saja)
- **Slice 1, 2, 3, 9 (Configuration, CSV Upload, Review Queue, Cash Entry)**: header halaman pakai Fraunces 28px regular biasa, tidak ada KPI hero

### Motion (one coordinated entrance only)

CSS-only staggered fade untuk sidebar entries pada first paint. Tidak ada lainnya yang animasi default — no hover lifts, no button bounces. Hormati `prefers-reduced-motion`.

```css
@keyframes navIn {
  from { opacity: 0; transform: translateX(-4px); }
  to   { opacity: 1; transform: none; }
}
[data-nav-item] { animation: navIn 320ms cubic-bezier(.2, .7, .2, 1) both; }
[data-nav-item]:nth-child(1) { animation-delay: 40ms; }
[data-nav-item]:nth-child(2) { animation-delay: 80ms; }
/* ... naik per 40ms hingga 9 */

@media (prefers-reduced-motion: reduce) {
  [data-nav-item] { animation: none; }
}
```

### Role Switcher Visual Treatment (dev-only marker)

Harus terbaca sebagai **scaffolding**, bukan product chrome. Mono uppercase + dashed border + prefix "DEV" warna warning + tooltip "Resets on reload". Diposisikan di top-bar kanan, dipisahkan dari kontrol asli oleh 8px gap + `border-l` divider.

```tsx
<button
  className="font-mono text-[12px] uppercase tracking-[0.08em] px-2 py-1
             border border-dashed border-[--color-border] rounded-sm
             text-[--color-foreground] hover:bg-[--color-surface-muted]"
  title="Dev role switcher · resets on reload"
>
  <span className="text-[10px] text-[--color-warning] mr-1.5">DEV</span>
  {role.toUpperCase()}
</button>
```

### Numeric Typography (non-negotiable)

Tabular figures wajib di setiap KPI / table / amount column. Single utility class:

```css
@layer utilities {
  .num {
    font-feature-settings: "tnum" 1, "lnum" 1, "zero" 1;
    font-variant-numeric: tabular-nums lining-nums slashed-zero;
    font-family: var(--font-mono);
  }
  .num-display {
    font-feature-settings: "tnum" 1, "lnum" 1;
    font-variant-numeric: tabular-nums;
    font-family: var(--font-display);
    font-optical-sizing: auto;
  }
}
```

Aturan: KPI big numbers → `.kpi-hero` / `.kpi-secondary` (Fraunces, tabular). Amount cells, IDs, hashes → `.num` (JetBrains Mono). 

**Color story untuk angka** (dikunci di brainstorm Decision 4):
- Angka **positif** dan default: `--color-foreground` (ink) — TIDAK dipakaikan `--color-pos`
- Angka **negatif**: `--color-neg` (oxide red) DAN dibungkus parentheses `(1,250.50)` per konvensi akuntansi
- Token `--color-pos` (muted moss) disisakan untuk **indikator status** (badge "reconciled", "validated", checkmark) — bukan untuk angka. Ini penting: kontras tipografi yang membawa hierarki, bukan warna. FT Print restraint, bukan Bloomberg colored.

### Anti-Patterns Locked Out

1. **Purple gradients, glassmorphism, neon accents.** Terbaca sebagai crypto-bro saat scan cepat.
2. **Proportional figures di kolom angka apa pun.** "1,111" harus selebar yang sama setiap baris — tanpa `tabular-nums`, kolom visually shimmer saat sort/scroll.
3. **Loud P/L coloring** (`#ef4444` / `#22c55e`). Pakai muted `--color-pos` / `--color-neg` saja.
4. **Scattered micro-interactions** (hover lifts on every card, dropdown spring transitions). Satu orchestrated entrance mengalahkan dua puluh micro-twitchy.
5. **Pill-shaped buttons / `max-w-7xl` content centering.** Industrial-utilitarian pakai 2–6px radii dan dense rows. Centering memotong tabel data yang menjadi alasan utama app ini ada.

### Editorial Accents Explicitly REJECTED (do not re-introduce)

Brainstorm 2026-05-10 secara eksplisit menolak elemen-elemen berikut untuk menjaga *intentionality, not intensity*. Foundation slice + slice mana pun setelahnya **tidak boleh** menambahkan ini tanpa brainstorm follow-up:

- ❌ **Italic Fraunces meta labels** (`as of Apr 30`, column headers italic). Ditolak karena: signature sudah dibawa oversized KPI; menambah italic = noise.
- ❌ **1px horizontal rule section separators** (newspaper-style horizontal rules antar section). Ditolak karena: shadcn `<Separator/>` sudah cukup; rule tambahan terbaca antik.
- ❌ **Drop cap pada page title** (huruf pertama Fraunces 64px floating-left). Ditolak karena: terlalu antik untuk dashboard yang dibuka harian; magazine vibe konflik dengan utility-first finance domain.
- ❌ **Bloomberg-saturated P&L coloring** (`#ef4444`/`#22c55e`). Sudah disebut di Anti-Patterns Locked Out; ditegaskan ulang di sini sebagai prinsip color story Decision 4.
- ❌ **Color positive numbers dengan `--color-pos`**. Token `--color-pos` ada di palette tapi RESERVED untuk indikator status (badge), BUKAN untuk angka. Angka positif tetap `--color-foreground`.

## System-Wide Impact

- **Interaction graph**: Setiap slice membaca `src/types/`, mungkin membaca `src/data/dummy-*`, memanggil `can()` dari `src/lib/permissions.ts`. Tidak ada callback tersembunyi (in-memory mock data, no DB hooks). Role switch di `useSessionStore` akan re-render seluruh app shell — pastikan layout component tidak menyimpan derived state yang stale terhadap role.
- **Error propagation**: Foundation tidak ada async I/O. Validation Zod schemas akan throw `ZodError` yang ditangani di per-screen error boundary nanti. Tidak ada retry layer.
- **State lifecycle risks**: Dummy data di-generate sekali per import (modul-level constants) — tidak ada lifecycle. Ketika slice 2 (CSV Upload) ingin "mutate" transactions, store-level mutation di Zustand bertanggung jawab; data file tetap immutable seed.
- **API surface parity**: Belum ada API/endpoint. Server Actions akan diintroduce per slice yang membutuhkan, tidak di Foundation.
- **Integration test scenarios** (3-5 cross-layer):
  1. Switch role Owner → Viewer di top-bar, sidebar entry "CSV Upload" hilang (PRD §7 row CSV Upload: Viewer No)
  2. Render `<RoleGate role="admin"><Button/></RoleGate>` di layout, button hanya muncul saat role=admin
  3. `getDummyTransactions()` dipanggil dua kali dengan seed sama → array referentially equal (atau deep-equal jika immutable copies)
  4. Reload halaman, role state tidak persisten (tidak pakai localStorage di MVP) — kembali ke default Owner; flag ini sebagai expected behavior, bukan bug
  5. Branded ID type guard: lewatkan `AccountId` ke fungsi yang minta `TransactionId` → TypeScript error compile-time

## Acceptance Criteria

- [x] `app/` ter-migrasi ke `src/app/`, `next dev` berjalan tanpa error, halaman default `/` masih render
- [x] `tsconfig.json` path alias `@/*` menunjuk `./src/*`, semua import mengikuti
- [x] `src/types/` berisi 11 interface dari PRD §11 + branded ID types untuk minimal `UserId`, `BusinessId`, `AccountId`, `TransactionId`, `CategoryId`
- [x] `src/data/dummy-*.ts` berisi 11 generator + factory `getDummyDataset(seed?: number)` yang return semua entitas terkonsolidasi
- [x] Volume dummy data sesuai PRD §12: 3 users, 1 business, 25 accounts (nama persis 25 akun PRD §9.1), 10.000 transactions, 30 categories, 40 rules, 100 review queue items, 50 transfer matches, 12 inventory closings, 100 audit logs
- [x] `src/app/(app)/layout.tsx` berisi sidebar nav dengan 9 entry (PRD §16: Dashboard, CSV Upload, Review Queue, Closing, Transactions, Reports, Inventory Closing, Cash Entry, Settings) — entry yang dilarang per role disembunyikan via `can()`
- [x] Role switcher dropdown di top-bar dengan 3 opsi (Owner/Admin/Viewer); ganti role mengubah sidebar visibility live
- [x] `src/lib/permissions.ts` mengencode tabel PRD §7 secara lengkap; unit test (jika test runner sudah dipasang di slice ini) atau type test memverifikasi semua row
- [x] `src/lib/ai/ai-provider.ts` interface + `mock-ai-provider.ts` implementation; tidak ada implementation real provider
- [x] `npm run lint` pass; `npm run build` pass
- [x] README atau `docs/foundation.md` mendokumentasikan keputusan: `src/` migration, no localStorage di MVP, permission via `can()`, dummy data immutability

## Success Metrics

- Slice 2 (CSV Upload) bisa dimulai tanpa membongkar `src/types/` atau `src/data/`
- `useSessionStore.switchRole(...)` mengubah sidebar dalam < 1 frame (tanpa flicker)
- Bundle JS untuk halaman shell tetap < 200 kB gzipped (Foundation tidak boleh menyumbang Recharts/TanStack ke initial bundle — itu tugas slice yang membutuhkan)
- Time-to-first-meaningful-screen setelah `npm run dev` < 5 detik di mesin dev

## Dependencies & Risks

**Dependencies**:
- Next.js 16.2.6 — pastikan `node_modules/next/dist/docs/` dibaca untuk pola App Router yang benar
- shadcn/ui CLI — generates komponen ke `src/components/ui/`
- Zustand v5 — minimal API, no middleware needed di Foundation

**Risks**:
- *Migrasi `app/` ke `src/app/` merusak deep-link saat dev*. Mitigasi: lakukan paling awal, test `next dev` sebelum lanjut.
- *Tailwind v4 setup berbeda dari v3 dokumentasi training*. Mitigasi: ikuti `node_modules/tailwindcss/dist/docs/` (jika ada) atau [tailwindcss.com/docs](https://tailwindcss.com/docs) versi v4.
- *Volume 10.000 transactions di dummy data bisa membesarkan bundle jika tidak code-split*. Mitigasi: generators di file terpisah, di-import dynamic (`await import('@/data/dummy-transactions')`) dari komponen yang membutuhkan, bukan dari layout.
- *Role switcher persistence di MVP*. Keputusan: TIDAK persist (sesuai PRD §5: no real auth). Risk minor: user kebingungan tentang "logout" — tambahkan tooltip "Dev role switcher — resets on reload".
- *frontend-design skill mendorong arah maximalist*. Mitigasi: di slice ini lock estetika ke "refined editorial / industrial-utilitarian" sebagai default.

### Research Insights — Dependencies & Risks

**Pitfalls tambahan yang muncul dari research:**

- **`searchParams` Promise silently undefined.** Lupa `await` di Server Component Page → `undefined` tanpa error. Wrap `<Suspense>` di sekitar Client Component yang memakai `useSearchParams()` agar production build tidak gagal.
- **Tailwind v4 OKLCH conversion.** shadcn/ui v4 men-translate HSL ke OKLCH. CSS custom yang hardcode HSL akan mismatch dengan komponen shadcn — gunakan token dari `@theme` saja, jangan campur warna mentah.
- **Recharts SSR incompatibility.** Recharts butuh DOM measurement → **wajib `'use client'` wrapper**. Pattern: Server Component fetch data, Client Component render chart. Defer install Recharts ke Reports slice — tidak install di Foundation.
- **shadcn sidebar maturity.** Komponen sidebar official ada tapi belum stable di semua versi. Foundation pakai custom `<aside>` + `<nav>` dengan swap path tertulis di plan (slice 2 atau 3 swap ke official).
- **Zustand SSR.** Hindari konsumsi store dari Server Component. Pattern: `'use client'` wrapper untuk komponen yang butuh `useSessionStore` (sidebar item, role switcher).

## Sources & References

- **Origin PRD**: [PRD_Finance_ERP_Dashboard.md](../../PRD_Finance_ERP_Dashboard.md) — bagian yang relevan: §6 (Target Users), §7 (Roles & Permissions), §11 (Data Model), §12 (Dummy Data Requirements), §14 (Tech Stack), §15 (Folder Structure), §16 (UI Design Direction)
- **Project constraints**: [AGENTS.md](../../AGENTS.md) — "This is NOT the Next.js you know" warning; baca `node_modules/next/dist/docs/` sebelum kode
- **Existing boilerplate**: [app/layout.tsx](../../app/layout.tsx), [app/page.tsx](../../app/page.tsx), [tsconfig.json](../../tsconfig.json), [next.config.ts](../../next.config.ts), [package.json](../../package.json)
- **Related plans**: belum ada — ini plan #001 untuk hari 2026-05-10
- **Next.js 16 docs (local mandatory read per AGENTS.md)**:
  - [`node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`](../../node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md)
  - [`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md`](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md) (async params)
  - [`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/layout.md`](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/layout.md) (no searchParams)
  - [`node_modules/next/dist/docs/01-app/03-api-reference/02-components/link.md`](../../node_modules/next/dist/docs/01-app/03-api-reference/02-components/link.md) (prefetch behavior)
  - [`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route-groups.md`](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route-groups.md)
  - [`node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md`](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md)
- **External best practices (verified 2026-05)**:
  - shadcn/ui Tailwind v4: <https://ui.shadcn.com/docs/tailwind-v4>
  - Zustand slices pattern: <https://zustand.docs.pmnd.rs/learn/guides/slices-pattern>
  - TanStack Table virtualization: <https://tanstack.com/table/v8/docs/framework/react/examples/virtualized-rows>
  - lucide-react tree-shaking: <https://lucide.dev/guide/packages/lucide-react>
- **Skills applied during deepening**: `frontend-design@claude-plugins-official` (locked to *refined editorial / industrial-utilitarian*)
