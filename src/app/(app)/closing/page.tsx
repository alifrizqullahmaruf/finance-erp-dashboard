import { PlaceholderScreen } from "@/components/layout/PlaceholderScreen";

export default function ClosingPage() {
  return (
    <PlaceholderScreen
      title="Closing"
      slice="Slice 7 · Pending — Triptych KPI signature"
      description="Centerpiece screen: 3 hero KPI (Net Profit, Cash Balance, Closing Readiness Score) at Fraunces 88px Light + 9 secondary KPI at 32px regular. Blocking validations panel, period-close action gated by close_period permission."
      acceptanceCriteria={[
        "Triptych hero KPI grid (.kpi-hero × 3 + .kpi-secondary × 9)",
        "Timeline + 25-account upload status",
        "Blocking validations panel (uncategorized, unresolved discrepancies, transfer-match pending)",
        "Closing readiness score calculation",
        "Owner-only close-period action (admin denied per PRD §7)",
        "Closing snapshot + SHA-256 hash on success",
      ]}
    />
  );
}
