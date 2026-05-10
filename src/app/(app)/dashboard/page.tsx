import { PlaceholderScreen } from "@/components/layout/PlaceholderScreen";

export default function DashboardPage() {
  return (
    <PlaceholderScreen
      title="Dashboard"
      slice="Slice 0 · Foundation"
      description="Landing surface for all roles. The full dashboard with KPI grid lands in Slice 7 (Closing Dashboard) — for now, this confirms the shell, sidebar permissions, and font stack are wired correctly."
      acceptanceCriteria={[
        "Renders for owner / admin / viewer roles",
        "Visible in sidebar regardless of role",
        "Font stack: Fraunces + Inter Tight + JetBrains Mono",
        "Theme tokens from @theme block applied",
      ]}
    />
  );
}
