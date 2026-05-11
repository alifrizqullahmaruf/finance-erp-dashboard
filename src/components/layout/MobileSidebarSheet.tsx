"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { useSessionStore } from "@/stores/useSessionStore";
import { cn } from "@/lib/utils";
import { Sidebar } from "./Sidebar";

// Mobile-only sidebar overlay (< md). Reuses <Sidebar /> with forceExpanded.
// Hidden via Tailwind `md:hidden`; auto-closes on: route change, viewport
// resize to >= md, ESC key, backdrop click. Body scroll locked when open.
export function MobileSidebarSheet() {
  const { mobileSidebarOpen, closeMobileSidebar } = useSessionStore(
    useShallow((s) => ({
      mobileSidebarOpen: s.mobileSidebarOpen,
      closeMobileSidebar: s.closeMobileSidebar,
    })),
  );
  const pathname = usePathname();

  // Auto-close on route change. Sheet should never persist across nav.
  useEffect(() => {
    closeMobileSidebar();
  }, [pathname, closeMobileSidebar]);

  // Auto-close on resize to md+ (avoids stale open state when user pivots
  // from phone to tablet/desktop layout).
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const handler = (e: MediaQueryListEvent) => {
      if (e.matches) closeMobileSidebar();
    };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [closeMobileSidebar]);

  // ESC dismiss.
  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileSidebar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileSidebarOpen, closeMobileSidebar]);

  // Body scroll lock while open.
  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [mobileSidebarOpen]);

  return (
    <>
      {/* Backdrop (also focusable + clickable button for explicit close) */}
      <button
        type="button"
        aria-label="Close navigation"
        tabIndex={mobileSidebarOpen ? 0 : -1}
        onClick={closeMobileSidebar}
        className={cn(
          "md:hidden fixed inset-0 z-40 bg-[oklch(22%_0.012_270/0.42)] backdrop-blur-[2px]",
          "motion-safe:transition-opacity motion-safe:duration-200",
          mobileSidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        )}
      />
      {/* Drawer */}
      <div
        role="dialog"
        aria-modal={mobileSidebarOpen ? "true" : undefined}
        aria-hidden={!mobileSidebarOpen}
        aria-label="Navigation"
        className={cn(
          "md:hidden fixed inset-y-0 left-0 z-50 w-60",
          "shadow-[0_0_64px_-16px_oklch(22%_0.012_270/0.24)]",
          "motion-safe:transition-transform motion-safe:duration-200",
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Sidebar forceExpanded />
      </div>
    </>
  );
}
