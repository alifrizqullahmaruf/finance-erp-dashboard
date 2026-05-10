import { PlaceholderScreen } from "@/components/layout/PlaceholderScreen";

export default function CashEntryPage() {
  return (
    <PlaceholderScreen
      title="Cash Entry"
      slice="Slice 9 · Pending — Mobile-first"
      description="Quick mobile cash transaction input: income / expense, amount, category, description, payment method, receipt placeholder, notes. Generates audit log entry on save."
      acceptanceCriteria={[
        "Mobile-first responsive layout (PRD §16: only this screen is mobile-first)",
        "Income / expense toggle",
        "Amount + category selector + description",
        "Receipt image placeholder upload",
        "Recent cash entries list",
        "Audit log entry on save",
      ]}
    />
  );
}
