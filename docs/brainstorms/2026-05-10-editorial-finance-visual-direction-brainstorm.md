---
name: Editorial Finance Visual Direction
description: Brainstorm output untuk visual direction Foundation slice + cascading decisions ke Closing Dashboard, Reports, Transactions Editor
date: 2026-05-10
related-skill: frontend-design@claude-plugins-official
related-plan: docs/plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md
---

# Editorial Finance Visual Direction

Brainstorm dijalankan dengan lensa skill `frontend-design`, tetapi memilih *refined minimalism executed with precision* (bukan maximalism) karena domain finance ERP butuh kebosanan-yang-dapat-dipercaya. Empat pertanyaan, empat keputusan dikunci, satu axis (typography pair) dikonfirmasi dari plan locked sebelumnya.

## What We're Locking

Visual identity untuk Foundation slice + cascading ke seluruh app screens. Keputusan ini akan men-drive section "UI Direction" di plan, lalu di-eksekusi `/ce:work`.

## Why This Approach

PRD §16 mensyaratkan "modern SaaS finance dashboard, clean, professional, business-oriented, data-table focused" — deskripsi yang ribuan dashboard sudah penuhi. Memilih satu arah ekstrem dengan eksekusi presisi (per prinsip frontend-design) menjadikan portfolio ini *spesifik* dan recognizable di Upwork screenshot, bukan generic. Editorial Finance dipilih karena:

- Memanfaatkan keterbacaan klasik tipografi serif untuk angka (signature element)
- Tidak konflik dengan kebutuhan density tabel (warm paper, dense rows tetap mungkin)
- Mudah membedakan dari kompetitor SaaS standard (yang hampir semuanya pakai Inter/Roboto + cool grey)

## Key Decisions

### Decision 1 — Base aesthetic: **Editorial Finance**

- **Typography triad**: Fraunces (display) + Inter Tight (body) + JetBrains Mono (numbers/IDs/hashes), semua dari Google Fonts via `next/font/google`
- **Color**: warm-paper light (oklch ~98% lightness, hue ~95) + ink-blue dark (oklch 16% lightness, hue 250)
- **Single accent**: deep teal (oklch 48% chroma 0.07 hue 195)
- **Money colors**: muted moss `--color-pos` + oxide red `--color-neg` (saturated Bloomberg-red/green ditolak)
- **Rejected alternatives**: Industrial Terminal (terlalu power-user, kurang welcoming untuk small-business owner), Calm Operator (kurang berbeda dari Linear/Notion-clones), Luxury Ledger (overdressed untuk small-business ERP)

### Decision 2 — Signature element: **Oversized serif KPI numbers**

- Annual-report opening spread vibe
- Memanfaatkan optical-sizing axis Fraunces (`axes: ["opsz"]`) untuk weight elegant di ukuran besar
- Screenshot pertama portfolio langsung berasa "annual report", bukan "dashboard SaaS biasa"
- **Rejected alternatives**: Newspaper rule lines + drop caps (terlalu antik kalau dipakai di seluruh app), italicized labels + tabular alignment (terlalu halus untuk hero screenshot), asymmetric grid + inverted header blocks (terlalu eksperimental — bisa terbaca un-trustworthy untuk finance domain)

### Decision 3 — KPI Hero treatment: **Triptych**

- **3 hero KPI** di-render dalam Fraunces **88px weight 300 (Light)**, tabular nums, optical-size active
  - Net Profit
  - Cash Balance
  - Closing Readiness Score
- **9 secondary KPI** di Fraunces 32px weight 400 (Regular), tabular nums
  - Total Revenue, Total Expenses, Unmatched Transactions, Uncategorized Transactions, Discrepancy Amount, Accounts Uploaded, Inventory COGS, Gross Margin, Working Capital (mengikuti PRD §9.3 KPI grid)
- **Layout**: 3 kolom hero di top section Closing Dashboard, lalu 3×3 grid sekunder
- **Rejected alternatives**: Single Statement (1 giant KPI 144px) — terasa kurang informatif untuk Closing Dashboard yang butuh banyak info simultan; Sextet (6 medium hero) — kurang dramatis di hero screenshot; Bloomberg Editorial (12 medium 40px) — kurang hierarki visual, kalah dramatis untuk portfolio

### Decision 4 — Color story: **Pure ink monochrome dengan oxide red exception**

- Semua angka **positif** dan default: `--color-foreground` (ink black di light, ink white di dark) — TIDAK colored hijau
- Hanya angka **negatif** yang berwarna `--color-neg` (oxide red) DAN dibungkus parentheses `(1,250.50)` per konvensi akuntansi
- Vibe: FT Print restraint — kontras tipografi membawa hierarki, warna tidak
- **Rejected alternatives**: Italic Fraunces meta labels, 1px horizontal rule section separators, drop cap pada page title — semua di-reject untuk *intentionality, not intensity*. Satu signature element (oversized KPI) + satu color exception (oxide red negatif) = cukup untuk recognizable. Lebih banyak = noise.

## Cascading Implications

Keputusan-keputusan di atas berdampak ke slice berikutnya — flag agar tidak diputuskan ulang:

- **Closing Dashboard (slice 7)**: Triptych layout di hero, KPI grid sekunder di bawah, blocking-validation panel pakai `--color-warning` (amber) bukan red — red dicadangkan eksklusif untuk angka negatif
- **Reports (slice 8)**: Setiap sub-report opening dengan oversized KPI Fraunces (mengikuti pattern triptych); chart Recharts pakai `--color-foreground-muted` untuk axis labels
- **Transactions Editor (slice 4)**: Amount column dalam JetBrains Mono, negatif di parentheses + oxide red. Tidak ada italic meta atau rule lines — kepadatan tabel sudah cukup hierarki
- **Inventory Closing (slice 6)**: COGS hasil di Fraunces 56px weight 400 (mid-tier, bukan triptych — bukan halaman utama)
- **CSV Upload (slice 2), Review Queue (slice 3), Configuration (slice 1), Cash Entry (slice 9)**: Header halaman pakai Fraunces 28px regular, KPI minimal — fokus utility, bukan hero

## Open Questions

Tidak ada — semua keputusan dikunci.

## Resolved Questions

(akan diisi jika ada follow-up brainstorm)

## Next Steps

1. Update section "UI Direction" di [`docs/plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md`](../plans/2026-05-10-001-feat-bootstrap-foundation-slice-plan.md) untuk mencantumkan Triptych spec eksplisit + clarify color story
2. Tambahkan referensi `origin: docs/brainstorms/2026-05-10-editorial-finance-visual-direction-brainstorm.md` ke frontmatter plan jika belum
3. Lanjut `/ce:work` pada Foundation slice — dengan visual identity yang sudah dikunci, eksekusi tinggal menerjemahkan keputusan-keputusan di atas ke kode
