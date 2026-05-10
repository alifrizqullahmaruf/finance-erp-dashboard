import { PlaceholderScreen } from "@/components/layout/PlaceholderScreen";

export default function InventoryPage() {
  return (
    <PlaceholderScreen
      title="Inventory Closing"
      slice="Slice 6 · Pending — COGS calculator"
      description="Per-period COGS input + auto calculation. COGS = Opening Inventory + Purchases − Closing Inventory. Compare gross margin against historical average and flag anomalies."
      acceptanceCriteria={[
        "Opening inventory / purchases / closing inventory inputs",
        "Auto-calculated COGS + gross margin",
        "Historical margin comparison with warning at >12% drift",
        "Lock after period close",
        "Updates closing dashboard readiness state",
      ]}
    />
  );
}
