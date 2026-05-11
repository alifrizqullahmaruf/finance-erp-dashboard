---
title: Polish & Ship — sidebar fix, mobile sidebar pattern, dashboard landing, README, branding
type: feat
status: completed
date: 2026-05-11
origin:
  - docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md
  - docs/plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md
  - docs/plans/2026-05-10-002-feat-closing-dashboard-plan.md
---

# Polish & Ship — sidebar fix, mobile sidebar pattern, dashboard landing, README, branding

## Overview

Quality slice — bukan slice fitur baru. Lima item untuk membuat project portfolio-ready setelah Foundation (#001) + Closing Dashboard (#002) selesai:

1. Fix sidebar full-height layout bug
2. Mobile sidebar sheet/drawer di < 768px
3. Polish `/dashboard` placeholder → landing yang men-summarize state app + CTA ke `/closing`
4. README.md untuk portfolio shipment
5. Branding — replace default favicon, update root metadata + Open Graph

Aplikasi `frontend-design` skill lens disetiap item untuk menjaga konsistensi Editorial Finance — TANPA re-introduce rejected accents (italic Fraunces meta, drop caps, horizontal rules dekoratif, saturated P&L coloring, positive numbers di `--color-pos`).

## Problem Statement / Motivation

Setelah slice 7 selesai, project punya halaman hero (`/closing`) yang impresif. Tapi 3 hal masih menghalangi shipment portfolio:

1. **Sidebar tidak meregang ke bottom viewport** karena `min-h-dvh` di parent + `h-full` di child = `h-full` resolve ke `auto`. Footer "NORTHSTAR · V0.1 (MVP)" nempel di akhir nav-list, bukan di bottom. Terlihat amatir di screenshot.
2. **Dashboard landing (`/dashboard`)** masih PlaceholderScreen — halaman pertama yang dibuka pengguna terlihat kosong. PRD §17 acceptance criteria #1 ("User can view dashboard summary") belum terpenuhi.
3. **README + favicon + OG metadata masih default `create-next-app`** — saat link project di-share ke recruiter Upwork, preview-nya generic "Create Next App" + Next.js logo. Portfolio-killing.
4. **Mobile responsiveness sebagian** — sidebar tidak hide di phone (< 640px); meskipun PRD §16 desktop-first, halaman placeholder di mobile terlihat broken karena sidebar 240px makan setengah layar.

Slice ini menutup keempat gap di atas dengan effort minimal (~1-2 hari) sebelum ship.

## Proposed Solution

### 1. Fix sidebar full-height bug (~10 menit)

Root cause: `min-h-dvh` di `<div>` wrapper di [`AppShell.tsx`](../../src/components/layout/AppShell.tsx) tidak punya explicit `height` — hanya `min-height`. `h-full` di [`Sidebar.tsx`](../../src/components/layout/Sidebar.tsx) tidak bisa resolve dengan benar (CSS percentage height butuh parent dengan explicit height).

Fix: ganti `flex min-h-dvh` → `flex h-dvh` di AppShell wrapper. Konsekuensi: konten yang lebih tinggi dari viewport akan men-scroll di `<main>` area (yang sudah punya `flex-1`), bukan di body. Itu desirable untuk dashboard data-heavy.

Alternatif (rejected): hapus `h-full` di Sidebar dan rely on flex `align-items: stretch`. Bekerja secara default, tapi ada edge case di Safari iOS dengan dvh; explicit `h-dvh` lebih predictable.

### 2. Mobile sidebar pattern — sheet/drawer di < 768px (~3 jam)

PRD §16: desktop-first. Tapi mobile bukan "broken" — sidebar 240px di < 640px makan setengah layar dan tidak bisa di-hide.

Pendekatan: di breakpoint `md` (768px) ke bawah, sidebar hide by default; tampil sebagai overlay drawer slide-from-left saat user tap hamburger button di topbar.

State: tambah `mobileSidebarOpen: boolean` + `toggleMobileSidebar()` + `closeMobileSidebar()` ke [`useSessionStore.ts`](../../src/stores/useSessionStore.ts).

Komponen baru:
- `src/components/layout/MobileSidebarSheet.tsx` — Client; overlay backdrop + slide-in panel + Sidebar di dalamnya
- Update `TopBar.tsx` — tambah hamburger button (lucide `Menu` icon) yang hanya muncul `md:hidden`
- Update `AppShell.tsx` — wrap Sidebar dengan responsive show/hide; render MobileSidebarSheet sebagai sibling untuk overlay

Trigger close: backdrop click, ESC key, navigasi ke route baru (subscribe `usePathname()` change).

### 3. Polish `/dashboard` landing (~3 jam)

Replace `PlaceholderScreen` di [`src/app/(app)/dashboard/page.tsx`](../../src/app/(app)/dashboard/page.tsx) dengan landing page Server Component yang berisi 4 blok:

1. **Welcome strip** — Page title `Fraunces 28px` "Dashboard" + greeting `"Welcome back, {ownerName}"` di subtitle muted + period chip menunjukkan periode aktif
2. **Mini KPI preview** — Reuse [`SecondaryKpi`](../../src/components/closing/SecondaryKpi.tsx) untuk 3 KPI utama (Total Revenue, Total Expenses, Net Profit) di grid 3×1, kemudian CTA `<Link>` "Open closing dashboard →" ke `/closing?period={latest}`. Compute via existing `aggregate()` di `@/lib/closing`.
3. **Recent activity** — Card berisi 5 latest audit logs (dari `dataset.auditLogs`). Setiap entry: timestamp (mono) + action chip + entityType + performedBy. Reuse [`StatusChip`](../../src/components/closing/StatusChip.tsx) dengan tone mapping.
4. **Quick actions** — Row 3 link button (variant `outline`) ke `/upload`, `/review`, `/transactions`, role-gated via `can()`.

Layout: vertikal stack dengan spacing yang sama dengan ClosingDashboard. Tidak ada Triptych di Dashboard — itu eksklusif `/closing` sebagai signature element. Mini KPI di Dashboard sengaja menggunakan ukuran `secondary` (32px) bukan `hero` (88px) agar `/closing` tetap punya monopoli atas hero treatment.

### 4. README.md untuk portfolio shipment (~1 jam)

Buat `README.md` di project root dengan struktur Ankane-style (concise, imperative, no over-ornamentation):

```markdown
# Northstar

Finance ERP dashboard for small business — CSV-based monthly closing system,
AI-ready architecture, dummy data only.

[Hero screenshot of /closing here]

## Stack

- Next.js 16 + React 19 + Tailwind CSS v4
- TypeScript (strict, branded IDs)
- Zustand v5 (mutation deltas, in-memory)
- Web Crypto API for SHA-256 closing hash

## Run

    npm install
    npm run dev

Open <http://localhost:3000>. Role switcher (dev only) top-right.

## Scope

**Complete:**
- Foundation slice — types, dummy data (10k transactions, deterministic
  seeded), layout shell, role-based permissions, AI provider interface
- Closing Dashboard — Triptych KPI hero, blocking validations, period
  timeline, 25-account upload status, owner-only period close with
  SHA-256 snapshot hash + audit log

**Placeholder (acceptance criteria documented per route):**
- CSV Upload, Review Queue, Transactions Editor, Reports,
  Inventory Closing, Cash Entry, Configuration

## Architecture

- Pure aggregation: `src/lib/closing/*` — no React, no store imports;
  reusable for future Reports slice + Server Action migration
- Lazy-merge: immutable seed + mutation store delta merged on demand;
  avoids loading 10k transactions into client state
- Visual identity: Editorial Finance (Fraunces + Inter Tight + JetBrains
  Mono; OKLCH warm-paper light + ink-blue dark; muted P&L colors)

## Docs

- [PRD](./PRD_Finance_ERP_Dashboard.md)
- [Visual direction brainstorm](./docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md)
- [Foundation plan](./docs/plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md)
- [Closing Dashboard plan](./docs/plans/2026-05-10-002-feat-closing-dashboard-plan.md)
- [Foundation notes](./docs/foundation.md)
```

Hero screenshot: ambil PNG dari `/closing` setelah `npm run dev`, simpan di `docs/screenshots/closing-dashboard.png`, link relative.

### 5. Branding — favicon + metadata + OG (~1 jam)

**Favicon**: Replace [`src/app/favicon.ico`](../../src/app/favicon.ico) (Next.js default) dengan custom mark — `N` glyph dalam Fraunces dengan warm-paper background, ink-blue text, 32×32 + 16×16 ICO. Generate via Inkscape atau favicon.io.

**Root metadata** ([`src/app/layout.tsx`](../../src/app/layout.tsx)): expand `metadata` export — add `themeColor`, `openGraph: { title, description, type: "website", url, images: [{ url: "/og.png", width: 1200, height: 630 }] }`, `twitter: { card: "summary_large_image" }`.

**Open Graph image**: 1200×630 PNG di `public/og.png`. Render Triptych mockup dengan dummy KPI numbers + judul "Northstar — Monthly Closing" di Fraunces. Generate via screenshot of an OG preview page atau Figma export.

## Technical Considerations

**Sidebar fix**: `h-dvh` di AppShell membuat seluruh layout = exact viewport height. Main content yang panjang men-scroll di `<main>`. Pastikan `<main>` punya `overflow-y-auto`. Currently `<main className="min-w-0 flex-1 px-8 py-6">` — perlu tambah `overflow-y-auto`. Konsekuensi: scrollbar muncul di main area, bukan body. Konsisten dengan `scrollbar-gutter: stable` di globals.css.

**Mobile sheet**: gunakan CSS `transition-transform` untuk slide. Backdrop opacity transition. Honor `prefers-reduced-motion` — disable slide animation. Z-index: sheet di-portal ke body (atau plain absolute dengan z-50). Lock body scroll saat sheet open (toggle `overflow-hidden` di `<html>`).

**Dashboard data**: Server Component memanggil `getDummyDataset()` sama seperti `/closing/page.tsx`. Latest period via `resolvePeriod(undefined, dataset.periodClosings)`. Audit log sort + slice 5. Cost minimal — same dataset already loaded for Closing.

**README screenshot**: tidak ada infrastructure auto-capture. User harus jalankan `npm run dev`, buka `/closing`, manual capture, save ke `docs/screenshots/closing-dashboard.png`. Plan men-document path, slice work hanya men-create directory + README; screenshot pengisian manual setelah merge.

**Branding licensing**: Fraunces, Inter Tight, JetBrains Mono semua Open Font License (OFL) — bebas untuk favicon/OG. No licensing concerns.

## Visual Specifications (frontend-design lens)

### Hamburger button (TopBar)

```tsx
<button
  type="button"
  onClick={toggleMobileSidebar}
  aria-label="Open navigation"
  className="md:hidden flex h-8 w-8 items-center justify-center rounded-sm
             text-[--color-foreground-muted] hover:bg-[--color-surface-muted]
             hover:text-[--color-foreground]"
>
  <Menu size={16} strokeWidth={1.5} aria-hidden />
</button>
```

Posisi: paling kiri di topbar (sebelum existing collapse-sidebar button). Existing collapse button (`PanelLeftClose`) di-hide pada `md:hidden`-inverse — hanya muncul `md:flex` (desktop).

### Mobile sidebar sheet

```tsx
{mobileSidebarOpen && (
  <>
    <button
      type="button"
      aria-label="Close navigation"
      onClick={closeMobileSidebar}
      className="md:hidden fixed inset-0 z-40 bg-[oklch(22%_0.012_270/0.42)] backdrop-blur-[2px]"
    />
    <div
      role="dialog"
      aria-modal="true"
      className="md:hidden fixed inset-y-0 left-0 z-50 w-60
                 bg-[--color-surface] border-r border-[--color-border]
                 shadow-[0_0_64px_-16px_oklch(22%_0.012_270/0.24)]
                 motion-safe:transition-transform"
    >
      <Sidebar /> {/* reuse existing component, ignore collapsed state on mobile */}
    </div>
  </>
)}
```

Slide-in animation: `motion-safe:translate-x-0` saat open, `-translate-x-full` saat closed. Backdrop opacity: 42% same as Modal backdrop. Width 240px (sama dengan desktop expanded — bukan collapsed; mobile butuh label terbaca).

### Dashboard landing layout

```tsx
<div className="flex min-w-0 flex-col gap-8">
  {/* 1. Welcome strip */}
  <header className="border-b border-[--color-border] pb-4">
    <h1 className="font-display text-[28px]">Dashboard</h1>
    <p className="mt-1 text-[13px] text-[--color-foreground-muted]">
      Welcome back, {ownerName}. Current period:{" "}
      <StatusChip tone={STATUS_TONE[period.status]} label={period.period} />
    </p>
  </header>

  {/* 2. Mini KPI preview — 3 secondary KPIs, NOT hero size */}
  <section className="grid grid-cols-3 gap-px bg-[--color-border] border-y border-[--color-border] max-md:grid-cols-1 max-md:gap-0">
    <SecondaryKpi label="Total Revenue" ... />
    <SecondaryKpi label="Total Expenses" ... />
    <SecondaryKpi label="Net Profit" ... />
  </section>
  <Link href={`/closing?period=${period.period}`}
        className="self-start text-[12px] uppercase tracking-[0.08em] text-[--color-accent] hover:text-[--color-accent-emphasis] hover:underline">
    Open closing dashboard →
  </Link>

  {/* 3. Recent activity */}
  <section className="border border-[--color-border]">
    <header className="px-6 py-3 border-b border-[--color-border]">
      <h2 className="font-display text-[20px]">Recent activity</h2>
    </header>
    <ol>
      {recentAudits.map((a) => (
        <li key={a.id} className="grid grid-cols-[auto_1fr_auto] items-baseline gap-4 px-6 py-3 border-b border-[--color-border] last:border-b-0">
          <time className="num text-[11px] text-[--color-foreground-muted]">{formatTimestamp(a.performedAt)}</time>
          <span className="text-[13px]"><Badge tone="neutral">{a.action}</Badge> {a.entityType}</span>
          <span className="text-[11px] text-[--color-foreground-muted]">{a.performedBy}</span>
        </li>
      ))}
    </ol>
  </section>

  {/* 4. Quick actions — role-gated */}
  <section className="flex flex-wrap gap-3">
    {can(role, "csv_upload") && <Link className={buttonVariants({ variant: "outline" })} href="/upload">Upload CSV</Link>}
    {can(role, "review_queue") && <Link className={buttonVariants({ variant: "outline" })} href="/review">Review queue</Link>}
    {can(role, "transactions_editor") && <Link className={buttonVariants({ variant: "outline" })} href="/transactions">Transactions</Link>}
  </section>
</div>
```

### Favicon mark

Minimal SVG, jangan over-design. Single `N` glyph dalam Fraunces 600 (semibold; di small size 300 Light hilang), warna ink-blue `oklch(22% 0.012 270)`, background warm-paper `oklch(98.4% 0.004 95)`, sharp corners 0 radius. Export 32×32 + 16×16 PNG → ICO. Tidak ada logo image lain — Fraunces N adalah merek visual.

### OG image

1200×630, full-bleed warm-paper background. Triptych preview di kiri (3 mini hero numbers Fraunces 96px tabular: Net Profit, Cash, Score 100%). Right side: judul "Northstar" Fraunces 84px + tagline "Monthly closing for small business" Inter Tight 24px muted + tiny "v0.1 · 2026" mono uppercase. Single horizontal line divider 1px `--color-border` di tengah-kanan untuk struktur.

## System-Wide Impact

- **Interaction graph**: Mobile sheet open menambah subscribe ke `mobileSidebarOpen` di `MobileSidebarSheet` + `TopBar` (hamburger toggle). Close trigger: backdrop click, ESC, OR `usePathname()` change → `useEffect` subscribe + call `closeMobileSidebar()`. Dashboard landing read same dataset as Closing — no new fetch.
- **Error propagation**: Tidak ada I/O baru. Existing error boundaries cukup.
- **State lifecycle risks**: Sheet state di-reset saat unmount (default). Saat user switch role di sheet, sidebar re-render dengan filtered nav — desirable. Saat sheet open + user resize ke desktop → sheet harus auto-close. Pattern: `useEffect` subscribe `window.matchMedia("(min-width: 768px)")` → close on match.
- **API surface parity**: Tidak ada API baru. Existing Server Component pattern berlaku.
- **Integration scenarios**: (a) Resize browser dari 1024 → 600 → 1024: sidebar transition dari static → drawer → static smooth, no flash. (b) Open sheet, navigate ke /closing, sheet auto-close. (c) Open sheet, press ESC, sheet close + focus return to hamburger. (d) `prefers-reduced-motion: reduce`: sheet appears instant, no slide. (e) Dashboard landing render dengan role=viewer: quick actions section hilang (no allowed actions).

## Acceptance Criteria

### Sidebar fix

- [x] `/closing`, `/dashboard`, dan semua route lain: sidebar mengisi 100% viewport height — footer "NORTHSTAR · V0.1 (MVP)" nempel di bottom viewport, BUKAN di akhir nav-list
- [x] `<main>` punya `overflow-y-auto` sehingga konten yang lebih tinggi dari viewport men-scroll di main area, bukan body
- [x] Resize browser height tidak menyebabkan layout shift

### Mobile sidebar

- [x] Di viewport ≥ 768px: sidebar tampil normal (240/56px collapsible)
- [x] Di viewport < 768px: sidebar hidden; hamburger button visible di topbar paling kiri
- [x] Hamburger click → sheet slide-in dari kiri, backdrop blur muncul
- [x] Backdrop click → sheet close
- [x] ESC key → sheet close
- [x] Navigate ke route baru di dalam sheet → sheet auto-close
- [x] Resize dari < 768px (sheet open) ke ≥ 768px → sheet auto-close, sidebar muncul normal
- [x] `prefers-reduced-motion: reduce` → slide animation disabled (instant show/hide)
- [x] Saat sheet open: body scroll locked (`overflow-hidden` di `<html>`)

### Dashboard landing

- [x] `/dashboard` TIDAK lagi merender `PlaceholderScreen`
- [x] Welcome strip menampilkan "Dashboard" title + greeting dengan owner name dari `dataset.business.ownerId` lookup ke `dataset.users` + period chip
- [x] Mini KPI section: 3 SecondaryKpi (Revenue/Expense/Profit) dari periode aktif
- [x] CTA "Open closing dashboard →" link ke `/closing?period={activePeriod}`
- [x] Recent activity card: 5 audit log terbaru (sort by `performedAt` desc)
- [x] Quick actions: 3 outline buttons (Upload / Review / Transactions), role-gated via `can()`
- [x] Viewer role: quick actions hilang (no allowed actions per PRD §7)
- [x] Net Profit negatif → render dalam parentheses + `--color-neg` (same convention as Closing)

### README + branding

- [x] `README.md` di project root dengan section: title, hero screenshot reference, Stack, Run, Scope (complete/placeholder), Architecture, Docs
- [x] `docs/screenshots/` directory dibuat (kosong, atau berisi screenshot kalau user sudah capture manual)
- [x] `src/app/favicon.ico` direplace dengan custom N mark (32+16 px ICO)
- [x] `src/app/layout.tsx` metadata diperluas: `themeColor`, `openGraph`, `twitter` fields
- [x] `public/og.png` (1200×630) ada di project (boleh placeholder kalau Anda mau generate sendiri)
- [x] Open `<head>` di built HTML menunjukkan og:image, og:title, og:description, theme-color

### Quality gates

- [x] `npm run lint` pass (no warnings, no errors)
- [x] `npm run build` pass (semua route generate)
- [x] No regression di `/closing` atau slice 7 functionality (manual smoke test)
- [x] Lighthouse Mobile score ≥ 90 untuk `/dashboard` dan `/closing` (target, tidak wajib bila kompleks dicapai)

## Success Metrics

- Sidebar full-height tercapai (visual verification)
- Mobile sheet smooth — buka tutup tanpa jank di phone-sized viewport (test di Chrome DevTools mobile emulation)
- `/dashboard` jadi entry point yang berasa "alive", bukan blank placeholder
- Saat URL project di-share di Slack/WhatsApp: OG preview menampilkan Triptych mockup + judul "Northstar — Monthly Closing", BUKAN "Create Next App"
- Recruiter Upwork yang buka project di GitHub melihat README dengan hero screenshot + stack — bukan default README kosong

## Dependencies & Risks

**Dependencies**: tidak ada npm dependency baru. Reuse existing primitives (Sidebar, SecondaryKpi, Badge, StatusChip, buttonVariants, Card).

**Risks**:
- *Mobile sheet di iOS Safari* — fixed positioning + dvh + overflow-hidden bisa berperilaku berbeda di Safari iOS (bottom address bar shifting). Mitigasi: test di Safari iOS atau emulator; fallback ke `100vh` (akan ada flash saat scrollbar adjust, acceptable di mobile portfolio).
- *Favicon design* — taste call. Risk: terlihat amatir kalau dibuat asal. Mitigasi: gunakan tool seperti realfavicongenerator.net atau favicon.io dengan Fraunces font, jangan tulis sendiri di Inkscape kecuali Anda yakin.
- *OG image generation* — perlu render Triptych mockup. Risk: kalau dilakukan manual di Figma butuh waktu. Mitigasi: bisa pakai placeholder image dulu (gradient warm-paper + judul) lalu upgrade ke screenshot Triptych nanti.
- *Dashboard landing scope creep* — temptation untuk men-add lebih banyak widget (chart, mini timeline, dll). Mitigasi: lock pada 4 blok di Proposed Solution. Tambahan defer ke future slice.
- *Sidebar h-dvh + Safari iOS* — `dvh` di Safari iOS punya history bug. Mitigasi: test di Safari iOS atau gunakan `100svh` (small viewport height) sebagai fallback. Acceptable untuk MVP.

## Sources & References

### Origin (cascading)

- **Brainstorm**: [docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md](../brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md) — visual direction lock (Fraunces triad, OKLCH tokens, single accent rule, anti-patterns)
- **Plan #001 Foundation**: [docs/plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md](2026-05-10-001-feat-bootstrap-foundation-slice-plan.md) — AppShell + Sidebar + TopBar yang akan di-fix
- **Plan #002 Closing Dashboard**: [docs/plans/2026-05-10-002-feat-closing-dashboard-plan.md](2026-05-10-002-feat-closing-dashboard-plan.md) — SecondaryKpi + StatusChip yang akan di-reuse di Dashboard landing

### Internal references

- [`src/components/layout/AppShell.tsx`](../../src/components/layout/AppShell.tsx) — fix target #1
- [`src/components/layout/Sidebar.tsx`](../../src/components/layout/Sidebar.tsx) — reused di MobileSidebarSheet
- [`src/components/layout/TopBar.tsx`](../../src/components/layout/TopBar.tsx) — hamburger button mount
- [`src/stores/useSessionStore.ts`](../../src/stores/useSessionStore.ts) — extend dengan `mobileSidebarOpen` state
- [`src/app/(app)/dashboard/page.tsx`](../../src/app/(app)/dashboard/page.tsx) — replace PlaceholderScreen
- [`src/app/layout.tsx`](../../src/app/layout.tsx) — metadata expansion
- [`src/app/favicon.ico`](../../src/app/favicon.ico) — replace

### External references

- MDN `dvh` viewport unit: <https://developer.mozilla.org/en-US/docs/Web/CSS/length#dvh>
- WAI-ARIA Dialog pattern (for sheet): <https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/>
- realfavicongenerator.net (favicon generator)
- Next.js `metadata.openGraph` API: <https://nextjs.org/docs/app/api-reference/functions/generate-metadata#opengraph>
- Ankane README style (concise prose, imperative tense): <https://github.com/ankane> (general pattern)

### Related work

- Plan #001 (completed, in master)
- Plan #002 (completed, in feat/closing-dashboard branch)
- This plan starts from feat/closing-dashboard branch (or merge to master first then branch new)
