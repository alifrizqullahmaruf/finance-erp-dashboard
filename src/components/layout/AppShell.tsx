import { MobileSidebarSheet } from "./MobileSidebarSheet";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

// Server component composer. Sidebar + TopBar + MobileSidebarSheet are
// Client Components that read useSessionStore directly.
//
// Layout grid (UI Direction in plan):
//   - Desktop sidebar 240/56px hidden on mobile (md:flex)
//   - Mobile sheet overlays at <md (slide-in drawer)
//   - TopBar 48px on top (contains hamburger on mobile, collapse on desktop)
//   - Main flex-1, padding 24px 32px, overflow-y-auto, no max-width
//   - --shell-content-h exposed for nested scroll containers
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex h-dvh"
      style={{ ["--shell-content-h" as string]: "calc(100dvh - 48px)" }}
    >
      <Sidebar className="hidden md:flex" />
      <MobileSidebarSheet />
      <div className="flex min-w-0 min-h-0 flex-1 flex-col">
        <TopBar />
        <main className="min-w-0 min-h-0 flex-1 overflow-y-auto px-8 py-6 max-md:px-4">
          {children}
        </main>
      </div>
    </div>
  );
}
