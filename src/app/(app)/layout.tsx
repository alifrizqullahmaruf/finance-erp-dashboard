import { AppShell } from "@/components/layout/AppShell";

// Authenticated shell. Single root layout (per Next 16 caveat: multiple
// root layouts trigger full HTML reload between groups). All 9 features
// live under this hierarchy for SPA-style transitions.
export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
