import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

// Server component composer. Sidebar + TopBar are Client Components that
// read useSessionStore directly; AppShell only handles structure.
//
// Layout grid (UI Direction in plan):
//   - Sidebar 240/56px (collapsible) on the left
//   - TopBar 48px on top
//   - Main flex-1, padding 24px 32px, no max-width (tables need full vp)
//   - --shell-content-h exposed for nested scroll containers
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex h-dvh"
      style={{ ["--shell-content-h" as string]: "calc(100dvh - 48px)" }}
    >
      <Sidebar />
      <div className="flex min-w-0 min-h-0 flex-1 flex-col">
        <TopBar />
        <main className="min-w-0 min-h-0 flex-1 overflow-y-auto px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
