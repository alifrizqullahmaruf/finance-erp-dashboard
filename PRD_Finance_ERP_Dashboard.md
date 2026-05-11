# PRD.md — Finance ERP Dashboard for Small Business

> **Build Status (2026-05-11)**: this PRD describes the full target product. The current shipment (v0.1) implements a portfolio-focused subset — 3 slices built (Foundation, Closing Dashboard, Polish & Ship), 7 slices deferred as placeholders with per-route acceptance criteria documented in-app. See §5 (scope split) and §17 (criteria split) for which items are **Met** vs **Deferred**. Other sections (§3, §4, §6–16, §18, §19) describe the full vision and remain valid future reference.

## 1. Project Title

**Finance ERP Dashboard for Small Business — CSV-based Monthly Closing System**

---

## 2. Product Summary

Finance ERP Dashboard adalah aplikasi web untuk membantu small business melakukan proses closing keuangan bulanan berbasis CSV. Aplikasi ini membantu user meng-upload file CSV dari berbagai akun, melakukan validasi, mengkategorikan transaksi dengan bantuan AI, mencocokkan transfer antar akun, melakukan reconciliation, menghitung inventory closing/COGS, dan menghasilkan laporan keuangan.

Untuk versi MVP, aplikasi ini **tidak menggunakan data real** dan **tidak langsung menghubungkan API bank/marketplace/accounting**. Semua data menggunakan **dummy data/mock data** agar project bisa cepat dibuat sebagai portfolio.

Namun, struktur aplikasinya tetap dibuat **AI-ready** dan **backend-ready**, sehingga nanti bisa diintegrasikan dengan:

- OpenAI
- Gemini
- Groq
- Claude API
- Supabase/PostgreSQL
- CSV real parser
- QuickBooks/Xero/Stripe/Plaid atau API lainnya

---

## 3. Background

Banyak small business masih mengelola keuangan bulanan secara manual menggunakan Excel, file CSV dari bank, laporan marketplace, payment gateway, dan catatan akuntan. Masalah yang sering muncul adalah:

- File CSV dari banyak sumber memiliki format berbeda.
- Transaksi sering duplikat.
- Kategori transaksi tidak konsisten.
- Transfer antar akun sulit dicocokkan.
- Closing bulanan sering terlambat.
- Perbedaan saldo sulit dilacak.
- Laporan keuangan tidak langsung tersedia.
- Accountant eksternal butuh akses laporan, tetapi tidak boleh melihat data personal tertentu.

Aplikasi ini dibuat untuk menyederhanakan workflow tersebut dalam satu dashboard.

---

## 4. Main Objective

Tujuan utama aplikasi ini adalah membuat sistem dashboard finance/ERP yang membantu small business menjalankan proses:

```txt
Upload CSV
↓
Validasi file dan template
↓
Preview transaksi
↓
Kategorisasi transaksi
↓
Review transaksi low-confidence
↓
Transfer matching
↓
Reconciliation
↓
Inventory closing
↓
Blocking validation
↓
Close period
↓
Generate reports
```

---

## 5. MVP Scope

MVP hanya fokus pada **frontend dan dummy data simulation**.

### v0.1 — Built (current portfolio shipment)

Selected slices delivered as fully functional, verified via plans #001 / #002 / #003 (all status `completed`):

- **Dashboard UI** — `/dashboard` welcome strip + mini KPI summary (Revenue / Expense / Profit) + recent activity (5 latest audit logs) + role-gated quick actions
- **Closing dashboard** — `/closing` with Triptych KPI hero (Net Profit + Cash Balance + Closing Readiness Score in Fraunces 88px Light), 9 secondary KPIs in 3×3 grid, 6-category blocking validations panel, 12-month period timeline, 25-account upload status grid (view-only)
- **Period closing engine** — owner-only 3-step confirmation modal (summary → SHA-256 hash preview → confirm); real Web Crypto API (`crypto.subtle.digest`) with pipe-delimited deterministic input; atomic mutation store applying period override + transaction lock + audit log entry
- **Mock audit trail** — auto-generated on close; visible on `/dashboard` recent activity
- **Mock AI suggestion** — `AIProvider` interface + `MockAIProvider` keyword-matcher (UI consumer deferred to slice 4)
- **Foundation** — 11 entity types with branded IDs, deterministic dummy data (mulberry32 seed: 3 users, 1 business, 25 accounts, 22 CSV templates, 50 uploads, 30 categories, 40 rules, 10 000 transactions, 50 transfer matches, 12 inventory + period closings, 100 audit logs), role-based permissions (Owner / Admin / Viewer with `can()` helpers), AppShell + responsive sidebar (desktop collapsible + mobile sheet drawer), Editorial Finance visual identity (Fraunces + Inter Tight + JetBrains Mono, OKLCH warm-paper light + ink-blue dark)
- **Portfolio polish** — README, custom SVG favicon, programmatic 1200×630 OG image (`ImageResponse`), expanded metadata (openGraph + twitter card + light/dark themeColor)

### v0.2+ — Deferred to future iterations

Each route below is implemented as a `PlaceholderScreen` that documents its own slice number and acceptance criteria. Foundation contracts (types, dummy data, permissions, AI interface, mutation store) already support these — slices need only the UI surface + flow logic:

- **CSV upload screen + parser engine** (template detection, balance continuity check, SHA-256 source UID duplicate detection)
- **Dummy CSV validation** (error / warning / valid result states)
- **25-account upload checklist as upload action** (currently view-only display in `/closing`)
- **Review queue UI** (low-confidence transactions awaiting accept / correct / create-rule workflow)
- **Transactions editor** (TanStack Table + Virtual data grid for 10 k rows, inline edit, bulk edit, filter / search / sort, audit trail drawer, manual transaction creation)
- **Inventory closing screen** (Opening + Purchases + Closing inputs, COGS auto-calculation, gross margin comparison against historical, margin anomaly warning)
- **Reports screen** (12 sub-reports per §9.5 with Recharts charts + simulated PDF/CSV export buttons)
- **Configuration screens** (CRUD for Accounts, Categories, Categorization Rules, CSV Templates)
- **Mobile-first manual cash entry** (income/expense, amount, category, receipt placeholder, notes; mobile-first responsive)
- **Mock PDF / CSV export buttons** (per Reports slice)

### Not Included in MVP (any version)

- Real authentication
- Real database persistence
- Real CSV production parser
- Real AI API call (interface ready; provider implementations deferred to post-MVP)
- Real PDF generation
- Real bank integration
- Real marketplace integration
- Real accounting integration
- Real payment gateway integration

---

## 6. Target Users

### 6.1 Owner

Owner adalah pemilik bisnis. Owner membutuhkan dashboard untuk melihat kondisi keuangan, memantau closing bulanan, melihat laporan, dan mengambil keputusan.

Owner dapat:

- Melihat semua data
- Approve closing period
- Melihat laporan lengkap
- Membuka ulang period jika diperlukan
- Melihat discrepancy
- Mengatur konfigurasi utama

---

### 6.2 Finance Admin

Finance Admin adalah user yang mengelola operasional keuangan harian.

Admin dapat:

- Upload CSV
- Review transaksi
- Edit kategori
- Membuat rule
- Melakukan reconciliation
- Mengelola transaction editor
- Menyiapkan closing bulanan
- Input manual cash transaction

---

### 6.3 Viewer / External Accountant

Viewer adalah akuntan eksternal yang hanya melihat laporan dan data non-personal.

Viewer dapat:

- Melihat laporan
- Melihat summary transaksi
- Melihat closing status
- Tidak bisa melihat data personal owner
- Tidak bisa edit transaksi
- Tidak bisa upload CSV
- Tidak bisa close period

---

## 7. User Roles and Permissions

| Feature | Owner | Admin | Viewer |
|---|---:|---:|---:|
| Dashboard | Yes | Yes | Yes |
| CSV Upload | Yes | Yes | No |
| Review Queue | Yes | Yes | No |
| Transactions Editor | Yes | Yes | View only |
| Reports | Yes | Yes | Yes |
| Inventory Closing | Yes | Yes | View only |
| Configuration | Yes | Limited | No |
| Manual Cash Entry | Yes | Yes | No |
| Close Period | Yes | No/Optional | No |
| Audit Log | Yes | Yes | View only |

For MVP, permissions can be simulated using a simple role switcher.

---

## 8. High-Level Application Flow

### 8.1 Full Monthly Closing Flow

```mermaid
flowchart TD
    A([Start Monthly Closing]) --> B[Select Closing Period]
    B --> C[Open CSV Upload Screen]
    C --> D[Upload CSV Files from 25 Accounts]
    D --> E[Detect CSV Template]
    E --> F[Generate Source UID Hash]
    F --> G[Check Duplicate Upload]
    G --> H{Duplicate?}

    H -- Yes --> I[Show Duplicate Warning]
    H -- No --> J[Preview CSV Data]

    I --> C
    J --> K[Run Balance Continuity Check]
    K --> L{Validation Passed?}

    L -- No --> M[Show Validation Errors]
    M --> C

    L -- Yes --> N[Import Transactions to Staging]
    N --> O[Run Categorization Engine]

    O --> P{Rule Match Found?}
    P -- Yes --> Q[Apply Rule Category]
    P -- No --> R[Use Mock AI Suggestion]

    Q --> S[Calculate AI/Rule Confidence]
    R --> S

    S --> T{Confidence >= 85%?}
    T -- Yes --> U[Mark as Categorized]
    T -- No --> V[Send to Review Queue]

    V --> W[User Accepts or Corrects Category]
    W --> X{Create Rule?}
    X -- Yes --> Y[Save New Categorization Rule]
    X -- No --> Z[Mark Transaction Reviewed]
    Y --> Z

    U --> AA[Run Transfer Matcher]
    Z --> AA

    AA --> AB[Suggest Transfer Matches]
    AB --> AC[Run Reconciliation Engine]
    AC --> AD{Discrepancy Found?}

    AD -- Yes --> AE[Show Discrepancy Candidates]
    AE --> AF[User Resolves Discrepancy]
    AD -- No --> AG[Mark Account Reconciled]
    AF --> AG

    AG --> AH[Open Inventory Closing]
    AH --> AI[Input Opening Inventory, Purchases, Closing Inventory]
    AI --> AJ[Calculate COGS]
    AJ --> AK[Validate Against Historical Margin]

    AK --> AL{Margin Anomaly?}
    AL -- Yes --> AM[Show Warning]
    AL -- No --> AN[Inventory Closing Valid]
    AM --> AN

    AN --> AO[Open Closing Dashboard]
    AO --> AP[Run Blocking Validations]
    AP --> AQ{All Validations Passed?}

    AQ -- No --> AR[Block Closing and Show Issues]
    AR --> AO

    AQ -- Yes --> AS[Ready to Close Period]
    AS --> AT[Owner Confirms Closing]
    AT --> AU[Generate Closing Snapshot]
    AU --> AV[Generate SHA-256 Closing Hash]
    AV --> AW[Lock Transactions]
    AW --> AX[Generate Reports]
    AX --> AY([Period Closed])
```

---

### 8.2 Simplified User Flow

```txt
1. User memilih bulan closing.
2. User upload CSV dari semua account.
3. Sistem mendeteksi template CSV.
4. Sistem melakukan validasi file dan saldo.
5. Sistem menampilkan preview transaksi.
6. Sistem mengkategorikan transaksi dengan rules.
7. Transaksi yang tidak cocok rules dikirim ke mock AI.
8. Jika confidence < 85%, transaksi masuk ke review queue.
9. User menerima atau memperbaiki kategori.
10. Jika user memperbaiki kategori, sistem menawarkan create rule.
11. Sistem mencocokkan transfer antar akun.
12. Sistem melakukan reconciliation.
13. User menyelesaikan discrepancy.
14. User menghitung inventory closing dan COGS.
15. Sistem menjalankan blocking validation.
16. Jika semua valid, owner dapat close period.
17. Setelah period closed, transaksi dikunci.
18. Sistem menampilkan laporan final.
```

---

## 9. Frontend Scope

Frontend terdiri dari 5 main screens, 1 inventory closing screen, configuration screens, dan mobile cash entry screen.

---

# 9.1 Screen 1 — CSV Upload

## Purpose

Screen ini digunakan untuk upload file CSV dari berbagai akun bisnis seperti bank, marketplace, payment gateway, wallet, dan cash account.

Untuk MVP, upload hanya berupa simulasi dengan dummy file/data.

## Key Features

- Drag-and-drop CSV upload
- Select account
- Select period
- Template auto-detection
- SHA-256 source UID hash simulation
- Duplicate upload detection
- Balance continuity check
- CSV preview table
- Monthly checklist untuk 25 accounts
- Validation summary
- Error/warning display

## CSV Upload Flow

```mermaid
flowchart TD
    A([Open CSV Upload Screen]) --> B[Select Month and Account]
    B --> C[Drag and Drop CSV File]
    C --> D[Read File Metadata]
    D --> E[Generate Mock SHA-256 Source UID]
    E --> F[Detect CSV Template]
    F --> G[Validate Required Columns]
    G --> H[Check Duplicate Source UID]
    H --> I[Run Balance Continuity Check]
    I --> J{Validation Result}

    J -- Error --> K[Show Error Message]
    J -- Warning --> L[Show Warning and Allow Review]
    J -- Valid --> M[Show CSV Preview]

    K --> C
    L --> M
    M --> N[Confirm Import]
    N --> O[Update Account Upload Status]
    O --> P[Send Transactions to Categorization Engine]
```

## 25 Account Checklist

The app should show checklist status for 25 accounts:

1. BBVA Bank
2. Santander Bank
3. Invex Credit Card
4. Mercado Pago
5. PayPal
6. Amazon
7. Mercado Libre
8. Shopify
9. Skydropx
10. Google Ads
11. Albo
12. Cash Account
13. Petty Cash
14. Owner Account
15. Brother Account
16. MSI Receivables
17. Marketplace Fees
18. Inventory Purchases
19. Sales Account
20. Refund Account
21. Shipping Account
22. Tax Account
23. Payroll Account
24. Vendor Payment Account
25. Miscellaneous Account

## Upload Status

Each account can have one of these statuses:

- Not uploaded
- Uploaded
- Validated
- Warning
- Error
- Duplicate detected

## UI Components

- Period selector
- Account selector
- Upload dropzone
- Upload checklist
- Validation card
- CSV preview table
- Template badge
- Duplicate warning alert
- Upload history table

---

# 9.2 Screen 2 — Review Queue

## Purpose

Screen ini menampilkan transaksi yang tidak bisa dikategorikan dengan confidence tinggi.

Semua transaksi dengan AI confidence di bawah 85% masuk ke review queue.

## Key Features

- Review cards
- AI category suggestion
- Confidence score
- AI reason/explanation
- Accept suggestion
- Correct category
- Create rule workflow
- Bulk accept
- Filter by account/category/confidence
- Mark as reviewed

## Review Queue Flow

```mermaid
flowchart TD
    A([Open Review Queue]) --> B[Load Transactions with Confidence Under 85%]
    B --> C[Show Review Cards]
    C --> D{User Action}

    D -- Accept AI Suggestion --> E[Apply Suggested Category]
    D -- Correct Category --> F[Open Category Selector]
    D -- Skip --> G[Keep in Review Queue]

    F --> H[User Selects Correct Category]
    H --> I{Create Rule?}

    I -- Yes --> J[Open Create Rule Modal]
    J --> K[Save New Rule]
    K --> L[Apply Rule to Similar Transactions]

    I -- No --> M[Apply Category Only]

    E --> N[Mark as Reviewed]
    L --> N
    M --> N

    N --> O[Remove from Queue]
    O --> P[Update Review Queue Count]
```

## AI Confidence Rule

```txt
If confidence < 85%, transaction goes to review queue.
If confidence >= 85%, transaction can be auto-categorized.
```

## Example Dummy AI Suggestion

```json
{
  "transaction_id": "trx_001",
  "description": "GOOGLE ADS 4829",
  "amount": 1250.5,
  "suggested_category": "Marketing Expense",
  "confidence": 0.78,
  "reason": "Description contains Google Ads, commonly categorized as marketing."
}
```

---

# 9.3 Screen 3 — Closing Dashboard

## Purpose

Screen ini menjadi pusat kontrol closing bulanan. User dapat melihat apakah semua account sudah upload, transaksi sudah dikategorikan, discrepancy sudah selesai, inventory closing sudah valid, dan period sudah siap ditutup.

## Key Features

- KPI grid
- Timeline visualization
- Status semua 25 accounts
- Blocking validation panel
- Discrepancy resolution summary
- Closing readiness score
- Period close action
- Immutable snapshot simulation
- Report generation simulation

## Closing Dashboard Flow

```mermaid
flowchart TD
    A([Open Closing Dashboard]) --> B[Load Current Period Status]
    B --> C[Calculate KPI Summary]
    C --> D[Check Account Upload Completion]
    D --> E[Check Uncategorized Transactions]
    E --> F[Check Unresolved Discrepancies]
    F --> G[Check Transfer Matching]
    G --> H[Check Inventory Closing]
    H --> I[Calculate Closing Readiness Score]
    I --> J{Ready to Close?}

    J -- No --> K[Show Blocking Issues]
    K --> L[User Resolves Issues]
    L --> A

    J -- Yes --> M[Show Close Period Button]
    M --> N[Owner Confirms Closing]
    N --> O[Generate Closing Snapshot]
    O --> P[Generate Closing Hash]
    P --> Q[Lock Transactions]
    Q --> R[Mark Period as Closed]
```

## KPI Grid

Required KPIs:

- Total revenue
- Total expenses
- Net profit
- Cash balance
- Unmatched transactions
- Uncategorized transactions
- Discrepancy amount
- Accounts uploaded
- Closing readiness score
- Inventory COGS
- Gross margin
- Working capital

## Blocking Validations

Closing is blocked if:

- Required account is missing
- Any transaction is uncategorized
- Any discrepancy is unresolved
- Any transfer match is pending
- Inventory closing is incomplete
- Balance continuity check fails

---

# 9.4 Screen 4 — Transactions Editor

## Purpose

Screen ini digunakan untuk mengelola semua transaksi dalam format data grid seperti Excel.

## Key Features

- 10,000+ rows dummy data
- Virtualized table
- In-place editing
- Bulk edit
- Filter
- Search
- Sort
- Manual transaction creation
- Audit trail drawer
- Category editing
- Split transaction support
- Transfer matching status
- Reconciliation status

## Transactions Editor Flow

```mermaid
flowchart TD
    A([Open Transactions Editor]) --> B[Load Transactions]
    B --> C[Render Virtualized Data Grid]
    C --> D{User Action}

    D -- Search/Filter --> E[Update Visible Rows]
    D -- Inline Edit --> F[Edit Cell Value]
    D -- Bulk Edit --> G[Apply Bulk Update]
    D -- Create Manual Entry --> H[Open Manual Entry Modal]
    D -- View Audit Trail --> I[Open Audit Trail Drawer]

    F --> J[Validate Edited Value]
    G --> J
    H --> K[Create New Transaction]

    J --> L[Save Change to Mock State]
    K --> L
    L --> M[Create Audit Log]
    M --> N[Refresh Table]
```

## Data Grid Columns

- Transaction ID
- Date
- Account
- Description
- Merchant
- Amount
- Currency
- Type
- Category
- AI confidence
- Transfer status
- Reconciliation status
- Source file
- Edited by
- Last updated
- Actions

---

# 9.5 Screen 5 — Reports

## Purpose

Screen ini menampilkan laporan finansial yang dibutuhkan owner dan accountant.

## Required Reports

1. Profit & Loss per Entity
2. Profit & Loss per Brand
3. Consolidated Profit & Loss
4. Cash Flow per Account
5. MSI Receivables Calendar
6. Bank Reconciliation Report
7. Marketplace Fees Report
8. Working Capital Report
9. Brother Account Balance Report
10. Expense by Category Report
11. Revenue by Channel Report
12. Inventory and COGS Report

## Reports Flow

```mermaid
flowchart TD
    A([Open Reports Screen]) --> B[Select Report Type]
    B --> C[Select Period]
    C --> D[Apply Filters]
    D --> E[Load Dummy Report Data]
    E --> F[Calculate Summary Cards]
    F --> G[Render Chart]
    G --> H[Render Detail Table]
    H --> I{User Action}

    I -- Export PDF --> J[Simulate PDF Export]
    I -- Export CSV --> K[Simulate CSV Export]
    I -- Change Filter --> D
```

## Recommended Charts

- Revenue vs expense line chart
- Expense by category chart
- Cashflow bar chart
- P&L trend chart
- Marketplace fees breakdown
- Working capital trend
- COGS vs gross margin chart

---

# 9.6 Additional Screen — Inventory Closing

## Purpose

Screen ini digunakan untuk menghitung Cost of Goods Sold atau COGS bulanan.

## Formula

```txt
COGS = Opening Inventory + Purchases - Closing Inventory
```

## Inventory Closing Flow

```mermaid
flowchart TD
    A([Open Inventory Closing]) --> B[Select Period]
    B --> C[Input Opening Inventory]
    C --> D[Input Purchases]
    D --> E[Input Closing Inventory]
    E --> F[Calculate COGS]
    F --> G[Calculate Gross Margin]
    G --> H[Compare with Historical Margin]
    H --> I{Margin Anomaly?}

    I -- Yes --> J[Show Warning]
    I -- No --> K[Mark as Normal]

    J --> L[User Reviews Warning]
    K --> M[Save Inventory Closing]
    L --> M
    M --> N[Update Closing Dashboard]
```

## Required Features

- Opening inventory input
- Purchases input
- Closing inventory input
- Auto COGS calculation
- Gross margin calculation
- Historical margin comparison
- Margin warning
- Inventory closing status
- Lock after period close

---

# 9.7 Configuration Screens

## Purpose

Configuration screens digunakan untuk mengatur master data sistem.

## Required Configuration Screens

### Accounts Configuration

Fields:

- Account name
- Account type
- Currency
- Opening balance
- Current balance
- Required for closing
- Active/inactive

### Rules Configuration

Fields:

- Rule name
- Condition
- Keyword/value
- Account scope
- Assigned category
- Priority
- Active/inactive

### Categories Configuration

Fields:

- Category name
- Parent category
- Type
- Report mapping
- Active/inactive

### CSV Templates Configuration

Fields:

- Template name
- Source type
- Column mapping
- Date format
- Amount format
- Currency
- Header row
- Unique identifier fields

---

# 9.8 Mobile-first Manual Cash Entry

## Purpose

Screen ini digunakan untuk input transaksi cash secara cepat dari mobile.

## Manual Cash Entry Flow

```mermaid
flowchart TD
    A([Open Mobile Cash Entry]) --> B[Choose Income or Expense]
    B --> C[Input Amount]
    C --> D[Select Category]
    D --> E[Add Description]
    E --> F[Add Receipt Placeholder]
    F --> G[Add Notes]
    G --> H[Save Transaction]
    H --> I[Create Audit Log]
    I --> J[Show Recent Cash Entries]
```

## Fields

- Date
- Type
- Amount
- Category
- Description
- Payment method
- Receipt image placeholder
- Notes

---

## 10. Backend Core Engines

For MVP, all engines are mocked using local TypeScript functions.

Recommended folder:

```txt
src/lib/engines/
```

---

# 10.1 CSV Parser Engine

## Purpose

Parse multiple CSV formats using template-driven logic.

## MVP Behavior

Use dummy CSV rows and template definitions.

## Features

- Template detection
- Column mapping
- Date normalization
- Amount normalization
- Source UID generation
- Duplicate detection simulation
- Balance continuity validation

## CSV Templates

The app should conceptually support around 22 templates:

1. BBVA
2. Santander
3. Invex
4. Mercado Pago
5. PayPal
6. Amazon
7. Mercado Libre
8. Shopify
9. Skydropx
10. Google Ads
11. Albo
12. Cash Manual
13. Stripe
14. Bank Generic
15. Credit Card Generic
16. Marketplace Generic
17. Wallet Generic
18. Shipping Provider
19. Advertising Platform
20. Vendor Payment
21. Refund Statement
22. Custom CSV

---

# 10.2 Categorization Engine

## Purpose

Categorize transactions using rules first, then AI suggestions.

## Priority

1. Manual rule
2. System rule
3. Historical correction rule
4. Mock AI suggestion
5. Uncategorized

## Categorization Flow

```mermaid
flowchart TD
    A([New Transaction]) --> B[Check Manual Rules]
    B --> C{Rule Found?}

    C -- Yes --> D[Apply Rule Category]
    C -- No --> E[Check System Rules]

    E --> F{System Rule Found?}
    F -- Yes --> G[Apply System Category]
    F -- No --> H[Call Mock AI Provider]

    H --> I[Return Suggested Category and Confidence]
    I --> J{Confidence >= 85%?}

    J -- Yes --> K[Auto Categorized]
    J -- No --> L[Send to Review Queue]
```

---

# 10.3 Transfer Matcher Engine

## Purpose

Automatically pair movements between accounts.

## Examples

- Mercado Libre to Mercado Pago
- PayPal to Bank
- Shopify to Bank
- Bank to Brother Account
- Bank to Cash Account

## Matching Criteria

- Similar amount
- Opposite transaction direction
- Date window tolerance
- Known transfer pattern
- Account pair configuration

---

# 10.4 Splits Engine

## Purpose

Generate mirror entries when a transaction is shared with a third party.

## Example

```txt
Original transaction:
Marketing Expense - $1,000

Split:
Business share - $500
Brother account receivable - $500
```

For MVP, this is simulated using local functions.

---

# 10.5 Amortization Engine

## Purpose

Calculate monthly portions of prepaid annual expenses.

## Example

```txt
Annual prepaid software expense: $1,200
Monthly amortization: $100
```

For MVP, this is calculated during report query.

---

# 10.6 Reconciliation Engine

## Purpose

Compare system balance with statement balance.

## Formula

```txt
Expected ending balance = Opening balance + Inflows - Outflows
Discrepancy = Statement ending balance - Expected ending balance
```

## Reconciliation Flow

```mermaid
flowchart TD
    A([Start Reconciliation]) --> B[Load Account Opening Balance]
    B --> C[Calculate Total Inflows]
    C --> D[Calculate Total Outflows]
    D --> E[Calculate Expected Ending Balance]
    E --> F[Compare with Statement Ending Balance]
    F --> G{Discrepancy?}

    G -- No --> H[Mark Account Reconciled]
    G -- Yes --> I[Generate Discrepancy Candidates]
    I --> J[User Reviews Candidates]
    J --> K[Resolve Discrepancy]
    K --> H
```

---

# 10.7 Period Closing Engine

## Purpose

Close accounting period and generate immutable snapshot.

## Closing Behavior

When period is closed:

- Transactions are locked
- Reports are snapshotted
- Closing hash is generated
- Audit log is created
- PDF generation is simulated
- Closed period cannot be edited unless reopened by owner

## Closing Hash Simulation

```txt
closing_hash = sha256(period + total_revenue + total_expense + net_profit + closed_at)
```

---

## 11. Data Model

The MVP should simulate 11 core tables using TypeScript interfaces and dummy arrays.

## 11 Core Tables

1. users
2. businesses
3. accounts
4. csv_uploads
5. transactions
6. categories
7. categorization_rules
8. transfer_matches
9. inventory_closings
10. period_closings
11. audit_logs

---

# 11.1 users

```ts
type UserRole = "owner" | "admin" | "viewer";

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
```

---

# 11.2 businesses

```ts
interface Business {
  id: string;
  name: string;
  baseCurrency: string;
  fiscalYearStartMonth: number;
  ownerId: string;
}
```

---

# 11.3 accounts

```ts
type AccountType =
  | "bank"
  | "credit_card"
  | "wallet"
  | "marketplace"
  | "cash"
  | "receivable"
  | "expense"
  | "other";

interface Account {
  id: string;
  name: string;
  type: AccountType;
  currency: string;
  openingBalance: number;
  currentBalance: number;
  isRequiredForClosing: boolean;
  isActive: boolean;
}
```

---

# 11.4 csv_uploads

```ts
type UploadStatus =
  | "not_uploaded"
  | "uploaded"
  | "validated"
  | "warning"
  | "error"
  | "duplicate";

interface CSVUpload {
  id: string;
  accountId: string;
  fileName: string;
  templateName: string;
  sourceUid: string;
  period: string;
  uploadedAt: string;
  uploadedBy: string;
  status: UploadStatus;
  rowCount: number;
  validationMessages: string[];
}
```

---

# 11.5 transactions

```ts
type TransactionType = "income" | "expense" | "transfer";
type TransactionStatus = "draft" | "posted" | "review" | "locked";

interface Transaction {
  id: string;
  date: string;
  accountId: string;
  description: string;
  merchant?: string;
  amount: number;
  currency: string;
  type: TransactionType;
  categoryId?: string;
  aiSuggestedCategoryId?: string;
  aiConfidence?: number;
  transferMatchId?: string;
  reconciliationStatus: "unreconciled" | "matched" | "discrepancy";
  sourceUploadId?: string;
  status: TransactionStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
```

---

# 11.6 categories

```ts
type CategoryType = "income" | "expense" | "asset" | "liability" | "equity";

interface Category {
  id: string;
  name: string;
  type: CategoryType;
  parentId?: string;
  reportMapping: string;
  isActive: boolean;
}
```

---

# 11.7 categorization_rules

```ts
interface CategorizationRule {
  id: string;
  name: string;
  condition:
    | "description_contains"
    | "merchant_equals"
    | "amount_equals"
    | "account_equals";
  value: string;
  categoryId: string;
  priority: number;
  isActive: boolean;
  createdFromCorrection: boolean;
}
```

---

# 11.8 transfer_matches

```ts
interface TransferMatch {
  id: string;
  sourceTransactionId: string;
  targetTransactionId: string;
  confidence: number;
  matchedBy: "system" | "manual";
  status: "suggested" | "confirmed" | "rejected";
}
```

---

# 11.9 inventory_closings

```ts
interface InventoryClosing {
  id: string;
  period: string;
  openingInventory: number;
  purchases: number;
  closingInventory: number;
  cogs: number;
  grossMargin: number;
  historicalMarginAverage: number;
  validationStatus: "normal" | "warning" | "critical";
  closedAt?: string;
}
```

---

# 11.10 period_closings

```ts
interface PeriodClosing {
  id: string;
  period: string;
  status: "open" | "in_progress" | "ready" | "blocked" | "closed";
  totalRevenue: number;
  totalExpense: number;
  netProfit: number;
  discrepancyAmount: number;
  closingHash?: string;
  closedAt?: string;
  closedBy?: string;
}
```

---

# 11.11 audit_logs

```ts
interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: "create" | "update" | "delete" | "close" | "reopen";
  oldValue?: Record<string, any>;
  newValue?: Record<string, any>;
  performedBy: string;
  performedAt: string;
}
```

---

## 12. Dummy Data Requirements

Create realistic dummy data for:

- 3 users
- 1 business
- 25 accounts
- 22 CSV templates
- 50 CSV uploads
- 10,000 transactions
- 30 categories
- 40 categorization rules
- 100 AI review queue transactions
- 50 transfer matches
- 12 report sections
- 12 months of monthly finance data
- 12 inventory closing records
- 100 audit logs

The dummy business should represent a small business selling through:

- Shopify
- Amazon
- Mercado Libre
- PayPal
- Mercado Pago
- Manual cash sales

---

## 13. AI Integration Plan

The MVP should not call real AI APIs. However, the architecture should prepare for AI integration.

## AI Provider Interface

```ts
interface AIProvider {
  categorizeTransaction(transaction: Transaction): Promise<AICategorizationResult>;
  detectCSVTemplate(csvSample: CSVSample): Promise<CSVTemplateDetectionResult>;
  generateMonthlyInsight(report: MonthlyReport): Promise<string>;
}
```

## Mock AI Provider

```ts
class MockAIProvider implements AIProvider {
  async categorizeTransaction(transaction: Transaction) {
    return {
      category: "Marketing Expense",
      confidence: 0.78,
      reason: "Mock AI detected an advertising-related keyword."
    };
  }
}
```

## Future AI Providers

```ts
class OpenAIProvider implements AIProvider {}
class GeminiProvider implements AIProvider {}
class GroqProvider implements AIProvider {}
class ClaudeProvider implements AIProvider {}
```

## AI Use Cases

AI can be used for:

1. Transaction categorization
2. CSV template detection
3. CSV column mapping suggestion
4. Description normalization
5. Duplicate transaction explanation
6. Discrepancy explanation
7. Monthly finance summary
8. Report insight generation

---

# 13.1 AI Categorization Prompt Template

```txt
You are a finance transaction categorization assistant.

Your task is to categorize the following business transaction.

Transaction:
- Date: {{date}}
- Account: {{account}}
- Description: {{description}}
- Merchant: {{merchant}}
- Amount: {{amount}}
- Currency: {{currency}}

Available categories:
{{categories}}

Return JSON only:
{
  "category": "string",
  "confidence": number,
  "reason": "string"
}
```

---

# 13.2 AI CSV Template Detection Prompt

```txt
You are a CSV format detection assistant.

Given the CSV headers and first 5 rows, detect which template this file belongs to.

Known templates:
{{templates}}

CSV headers:
{{headers}}

Sample rows:
{{rows}}

Return JSON only:
{
  "template_name": "string",
  "confidence": number,
  "detected_columns": {
    "date": "string",
    "description": "string",
    "amount": "string",
    "balance": "string"
  },
  "warnings": ["string"]
}
```

---

# 13.3 AI Monthly Insight Prompt

```txt
You are a finance analyst for a small business.

Analyze this monthly financial summary:

{{monthly_summary}}

Explain:
1. What improved this month
2. What got worse
3. Main expense drivers
4. Cashflow risks
5. Recommended actions

Use simple business language.
Return the result in concise bullet points.
```

---

## 14. Recommended Technical Stack

```txt
Frontend:
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts
- TanStack Table
- TanStack Virtual
- React Hook Form
- Zod
- Zustand or React Context

Backend Simulation:
- Mock service layer
- TypeScript utility functions
- Local dummy data

Future Backend:
- Supabase PostgreSQL
- Prisma ORM
- Supabase Storage
- Row Level Security
- API Routes or Server Actions

Future AI Integration:
- OpenAI API
- Gemini API
- Groq API
- Claude API
```

---

## 15. Recommended Folder Structure

```txt
src/
  app/
    dashboard/
    upload/
    review-queue/
    closing/
    transactions/
    reports/
    inventory-closing/
    settings/
      accounts/
      rules/
      categories/
      csv-templates/
    cash-entry/
  components/
    layout/
    dashboard/
    upload/
    review/
    closing/
    transactions/
    reports/
    inventory/
    settings/
    shared/
  data/
    dummy-users.ts
    dummy-business.ts
    dummy-accounts.ts
    dummy-csv-uploads.ts
    dummy-csv-templates.ts
    dummy-transactions.ts
    dummy-categories.ts
    dummy-rules.ts
    dummy-reports.ts
    dummy-inventory.ts
    dummy-audit-logs.ts
  lib/
    engines/
      csv-parser.ts
      categorization-engine.ts
      transfer-matcher.ts
      split-engine.ts
      amortization-engine.ts
      reconciliation-engine.ts
      period-closing-engine.ts
    ai/
      ai-provider.ts
      mock-ai-provider.ts
      openai-provider.ts
      gemini-provider.ts
      groq-provider.ts
      claude-provider.ts
    services/
      dashboard-service.ts
      upload-service.ts
      transaction-service.ts
      report-service.ts
      closing-service.ts
    utils/
      hash.ts
      currency.ts
      date.ts
      reports.ts
  types/
    user.ts
    business.ts
    account.ts
    transaction.ts
    report.ts
    inventory.ts
```

---

## 16. UI Design Direction

The UI should feel like a modern SaaS finance dashboard.

## Design Style

- Clean
- Professional
- Business-oriented
- Dashboard-heavy
- Data-table focused
- Desktop-first for finance operation
- Mobile-first only for manual cash entry

## UI Elements

- Sidebar navigation
- KPI cards
- Data tables
- Status badges
- Progress bars
- Timeline components
- Drawer panels
- Modal forms
- Empty states
- Alert banners
- Charts
- Filter toolbar
- Bulk action toolbar

## Suggested Navigation

```txt
Dashboard
CSV Upload
Review Queue
Closing
Transactions
Reports
Inventory Closing
Cash Entry
Settings
```

---

## 17. Acceptance Criteria

Original numbering preserved (1–30) for cross-reference. Each item is tagged **Met** (delivered in v0.1) or **Deferred** (placeholder route only; implementation belongs to a future slice).

### v0.1 — Met (11 / 30)

1. ✅ **Met** — User can view dashboard summary (`/dashboard` welcome + mini KPI + recent activity + quick actions)
6. ✅ **Met** — User can see 25-account upload checklist (`/closing` AccountUploadStatus 5×5 grid; view-only — upload action deferred to slice 2)
12. ✅ **Met** — User can view closing dashboard (`/closing`)
13. ✅ **Met** — User can see KPI grid (Triptych hero × 3 in Fraunces 88px Light + secondary 3×3 in Fraunces 32px)
14. ✅ **Met** — User can see closing timeline (PeriodTimeline 12-month horizontal strip with status chips)
15. ✅ **Met** — User can see blocking validations (BlockingValidationsPanel — 6 categories with status icons + counts + CTAs)
19. ✅ **Met** — User can view audit trail (`/dashboard` recent activity card shows 5 latest entries; per-transaction drawer deferred to slice 4)
27. ✅ **Met** — All data comes from dummy/mock data (deterministic mulberry32 seed; same seed → same output across runs)
28. ✅ **Met** — Codebase is ready for future AI integration (`AIProvider` interface + `MockAIProvider` strategy pattern; future OpenAI/Gemini/Groq/Claude implementations drop in without refactor)
29. ✅ **Met** — Codebase is ready for future backend/database integration (pure aggregation functions in `src/lib/closing/*` with zero React/Zustand imports, lazy-merge mutation pattern, atomic `closePeriod()` shape matches future Server Action 1:1)
30. ✅ **Met** — UI is portfolio-ready and presentable for Upwork (Editorial Finance visual identity locked, Triptych signature element, mobile responsive sidebar, programmatic OG image, custom favicon, polished README)

### v0.2+ — Deferred (19 / 30)

Each placeholder route in-app documents its slice number + acceptance criteria. No regression at code review time — these are intentional gaps, not bugs.

2. ⏳ **Deferred** — User can open CSV upload screen — placeholder at `/upload` (slice 2)
3. ⏳ **Deferred** — User can simulate CSV upload — placeholder (slice 2)
4. ⏳ **Deferred** — User can see template detection result — placeholder (slice 2)
5. ⏳ **Deferred** — User can see validation result — placeholder (slice 2)
7. ⏳ **Deferred** — User can preview CSV rows — placeholder (slice 2)
8. ⏳ **Deferred** — User can see review queue transactions — placeholder at `/review` (slice 3)
9. ⏳ **Deferred** — User can accept AI category suggestion — placeholder (slice 3)
10. ⏳ **Deferred** — User can correct category manually — placeholder (slice 3)
11. ⏳ **Deferred** — User can create rule from correction — placeholder (slice 3)
16. ⏳ **Deferred** — User can view transaction data grid — placeholder at `/transactions` (slice 4)
17. ⏳ **Deferred** — User can filter/search/sort transactions — placeholder (slice 4)
18. ⏳ **Deferred** — User can edit transaction fields — placeholder (slice 4)
20. ⏳ **Deferred** — User can create manual transaction — placeholder (slice 4)
21. ⏳ **Deferred** — User can view 12 report sections — placeholder at `/reports` (slice 8)
22. ⏳ **Deferred** — User can simulate export PDF/CSV — placeholder (slice 8)
23. ⏳ **Deferred** — User can calculate inventory COGS — placeholder at `/inventory` (slice 6; data is computed for closing dashboard but no input UI)
24. ⏳ **Deferred** — User can see margin anomaly warning — placeholder (slice 6; `validationStatus` field exists in `InventoryClosing` data structure but no UI surface)
25. ⏳ **Deferred** — User can manage accounts, categories, rules, and CSV templates — placeholder at `/settings` (slice 1)
26. ⏳ **Deferred** — User can use mobile cash entry screen — placeholder at `/cash` (slice 9)

### Coverage summary

- **11 / 30 met** (37%) — all foundation + closing-dashboard + portfolio-readiness criteria
- **19 / 30 deferred** (63%) — all functional slices outside closing dashboard
- **Engineering criteria (#27, #28, #29, #30)**: 4 / 4 met (100%) — the architectural quality items are fully delivered, even though functional UI coverage is partial

---

## 18. Future Enhancements

Future versions can include:

- Real Supabase database
- Real authentication
- Real RLS policies
- Real CSV parser
- Real CSV storage bucket
- 7-year original CSV retention
- Real AI transaction categorization
- Real Gemini/OpenAI/Groq/Claude provider
- Real PDF report generation
- Real QuickBooks/Xero integration
- Real bank/payment gateway integration
- Accountant invitation workflow
- Multi-business workspace
- Notification system
- WhatsApp/email reminders
- Forecasting and anomaly detection

---

## 19. Important Development Instruction

Build the project using dummy data first.

Do not call external AI APIs in MVP.

The most important objective is to create a polished and realistic finance ERP dashboard portfolio project.

The system should demonstrate:

- Strong frontend engineering
- Clean dashboard UI
- Complex data table handling
- Accounting workflow understanding
- CSV-based business process
- AI-ready architecture
- Modular service design
- Future backend readiness

The first version should be impressive visually and functionally, even if all data is dummy.
