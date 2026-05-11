"use client";

import { useShallow } from "zustand/react/shallow";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useSessionStore } from "@/stores/useSessionStore";
import { RoleSwitcher } from "./RoleSwitcher";

// Top-bar height locked at 48px to maximize table real-estate (UI Direction
// section in plan). Period selector is a placeholder until slice 7 wires
// real period state into a global store.
export function TopBar() {
  const { sidebarCollapsed, toggleSidebar, toggleMobileSidebar } =
    useSessionStore(
      useShallow((s) => ({
        sidebarCollapsed: s.sidebarCollapsed,
        toggleSidebar: s.toggleSidebar,
        toggleMobileSidebar: s.toggleMobileSidebar,
      })),
    );

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-[--color-border] bg-[--color-surface] px-3">
      {/* Mobile hamburger — opens drawer at <md */}
      <button
        type="button"
        onClick={toggleMobileSidebar}
        aria-label="Open navigation"
        className="md:hidden flex h-8 w-8 items-center justify-center rounded-sm text-[--color-foreground-muted] hover:bg-[--color-surface-muted] hover:text-[--color-foreground]"
      >
        <Menu size={16} strokeWidth={1.5} aria-hidden />
      </button>
      {/* Desktop sidebar collapse — hidden on mobile (sheet handles it) */}
      <button
        type="button"
        onClick={toggleSidebar}
        className="hidden md:flex h-8 w-8 items-center justify-center rounded-sm text-[--color-foreground-muted] hover:bg-[--color-surface-muted] hover:text-[--color-foreground]"
        aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {sidebarCollapsed ? (
          <PanelLeftOpen size={16} />
        ) : (
          <PanelLeftClose size={16} />
        )}
      </button>

      <div className="flex items-baseline gap-2 text-[12px] text-[--color-foreground-muted]">
        <span className="uppercase tracking-[0.08em]">Period</span>
        <span className="num text-[--color-foreground]">
          {currentPeriodLabel()}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span className="border-l border-[--color-border] pl-3 text-[11px] uppercase tracking-[0.08em] text-[--color-foreground-muted]">
          Dev session
        </span>
        <RoleSwitcher />
      </div>
    </header>
  );
}

function currentPeriodLabel(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
