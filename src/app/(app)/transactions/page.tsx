import { PlaceholderScreen } from "@/components/layout/PlaceholderScreen";

export default function TransactionsPage() {
  return (
    <PlaceholderScreen
      title="Transactions"
      slice="Slice 4 · Pending — TanStack Table + Virtual"
      description="Excel-grade data grid for 10,000 dummy rows. Virtualized rows, in-place editing, bulk edit, filter / search / sort, audit trail drawer, manual transaction creation, split-transaction support."
      acceptanceCriteria={[
        "Virtualized table renders 10k rows smoothly",
        "Inline edit + bulk edit",
        "Filter + search + sort with stable sort",
        "Audit trail drawer per row",
        "Manual transaction modal",
        "Reconciliation status column",
        "Transfer-match status column",
        "Viewer role: read-only (no edit affordances)",
      ]}
    />
  );
}
