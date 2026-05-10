import { PlaceholderScreen } from "@/components/layout/PlaceholderScreen";

export default function ReportsPage() {
  return (
    <PlaceholderScreen
      title="Reports"
      slice="Slice 8 · Pending — Recharts in 'use client' wrappers"
      description="12 sub-reports per PRD §9.5 (P&L per entity / brand / consolidated, cashflow per account, MSI receivables calendar, bank reconciliation, marketplace fees, working capital, brother account balance, expense by category, revenue by channel, inventory & COGS). Recharts wrapped in Client Components — Server Component fetches data."
      acceptanceCriteria={[
        "Report selector renders all 12 sub-reports",
        "Period filter + apply",
        "Summary cards + chart + detail table per report",
        "Simulated PDF / CSV export",
        "Hero KPI per report opening (.kpi-hero usage)",
      ]}
    />
  );
}
