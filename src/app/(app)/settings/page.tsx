import { PlaceholderScreen } from "@/components/layout/PlaceholderScreen";

export default function SettingsPage() {
  return (
    <PlaceholderScreen
      title="Settings"
      slice="Slice 1 · Pending — Master data CRUD"
      description="Configuration screens for Accounts, Categories, Categorization Rules, and CSV Templates. Master data that upload + categorization engines depend on (PRD §9.7)."
      acceptanceCriteria={[
        "Accounts: name, type, currency, opening balance, required-for-closing flag",
        "Categories: name, type, parent, report mapping",
        "Rules: condition + value + assigned category + priority",
        "CSV Templates: source type, column mapping, date format, unique identifier fields",
        "Owner: full edit; Admin: limited (no destructive operations); Viewer: deny entire route",
      ]}
    />
  );
}
