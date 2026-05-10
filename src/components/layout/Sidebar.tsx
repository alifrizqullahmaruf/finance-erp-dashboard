"use client";

import { useShallow } from "zustand/react/shallow";
import {
  BarChart3,
  Boxes,
  CircleDollarSign,
  FileSpreadsheet,
  Inbox,
  LayoutDashboard,
  Receipt,
  Settings,
  Wallet,
} from "lucide-react";
import { useSessionStore } from "@/stores/useSessionStore";
import { can, FEATURE_NAV, type Feature } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { NavItem } from "./NavItem";

const ICONS: Record<Feature, React.ReactNode> = {
  dashboard: <LayoutDashboard size={16} />,
  csv_upload: <FileSpreadsheet size={16} />,
  review_queue: <Inbox size={16} />,
  closing_dashboard: <CircleDollarSign size={16} />,
  transactions_editor: <Receipt size={16} />,
  reports: <BarChart3 size={16} />,
  inventory_closing: <Boxes size={16} />,
  manual_cash_entry: <Wallet size={16} />,
  configuration: <Settings size={16} />,
  // Audit log isn't in the nav (PRD §16) — accessed via drawer in transactions.
  close_period: null,
  audit_log: null,
};

export function Sidebar() {
  const { currentRole, sidebarCollapsed } = useSessionStore(
    useShallow((s) => ({
      currentRole: s.currentRole,
      sidebarCollapsed: s.sidebarCollapsed,
    })),
  );

  const visible = FEATURE_NAV.filter((entry) => can(currentRole, entry.feature));

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-[--color-border] bg-[--color-surface]",
        sidebarCollapsed ? "w-14" : "w-60",
      )}
    >
      <div
        className={cn(
          "flex h-12 items-center border-b border-[--color-border] px-3",
          sidebarCollapsed && "justify-center px-0",
        )}
      >
        <span
          className={cn(
            "font-display text-[18px] leading-none",
            sidebarCollapsed && "text-[16px]",
          )}
          style={{ fontOpticalSizing: "auto" }}
        >
          {sidebarCollapsed ? "N" : "Northstar"}
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-px overflow-y-auto p-2">
        {visible.map((entry) => (
          <NavItem
            key={entry.feature}
            href={entry.href}
            label={entry.label}
            icon={ICONS[entry.feature]}
            collapsed={sidebarCollapsed}
          />
        ))}
      </nav>

      <div
        className={cn(
          "border-t border-[--color-border] p-3 text-[10px] uppercase tracking-[0.08em] text-[--color-foreground-muted]",
          sidebarCollapsed && "px-0 text-center",
        )}
      >
        {sidebarCollapsed ? "v0.1" : "Northstar · v0.1 (mvp)"}
      </div>
    </aside>
  );
}
