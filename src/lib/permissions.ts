import type { UserRole } from "@/types/user";

// PRD §7 — User Roles and Permissions table encoded as a (feature × role)
// matrix. Slices read this via `can(role, feature)` instead of redefining
// permission checks per screen.

export type Feature =
  | "dashboard"
  | "csv_upload"
  | "review_queue"
  | "closing_dashboard"
  | "transactions_editor"
  | "reports"
  | "inventory_closing"
  | "configuration"
  | "manual_cash_entry"
  | "close_period"
  | "audit_log";

export type Access = "allow" | "view" | "deny" | "limited";

const TABLE: Record<UserRole, Record<Feature, Access>> = {
  owner: {
    dashboard: "allow",
    csv_upload: "allow",
    review_queue: "allow",
    closing_dashboard: "allow",
    transactions_editor: "allow",
    reports: "allow",
    inventory_closing: "allow",
    configuration: "allow",
    manual_cash_entry: "allow",
    close_period: "allow",
    audit_log: "allow",
  },
  admin: {
    dashboard: "allow",
    csv_upload: "allow",
    review_queue: "allow",
    closing_dashboard: "allow",
    transactions_editor: "allow",
    reports: "allow",
    inventory_closing: "allow",
    configuration: "limited",
    manual_cash_entry: "allow",
    close_period: "deny", // PRD §7 marks this No/Optional for admin; default deny in MVP.
    audit_log: "allow",
  },
  viewer: {
    dashboard: "allow",
    csv_upload: "deny",
    review_queue: "deny",
    closing_dashboard: "view",
    transactions_editor: "view",
    reports: "allow",
    inventory_closing: "view",
    configuration: "deny",
    manual_cash_entry: "deny",
    close_period: "deny",
    audit_log: "view",
  },
};

// Returns true if the role can access (any non-deny level).
export function can(role: UserRole, feature: Feature): boolean {
  return TABLE[role][feature] !== "deny";
}

// Returns true only if the role can mutate (allow / limited).
export function canEdit(role: UserRole, feature: Feature): boolean {
  const access = TABLE[role][feature];
  return access === "allow" || access === "limited";
}

// Returns the raw access level (used by UI to render disabled/read-only states).
export function accessLevel(role: UserRole, feature: Feature): Access {
  return TABLE[role][feature];
}

// Sidebar visibility map: feature → label, used by AppShell sidebar.
// 9 entries per PRD §16 (audit log accessed via drawer in transactions, not nav).
export const FEATURE_NAV: Array<{
  feature: Feature;
  label: string;
  href: string;
}> = [
  { feature: "dashboard", label: "Dashboard", href: "/dashboard" },
  { feature: "csv_upload", label: "CSV Upload", href: "/upload" },
  { feature: "review_queue", label: "Review Queue", href: "/review" },
  { feature: "closing_dashboard", label: "Closing", href: "/closing" },
  { feature: "transactions_editor", label: "Transactions", href: "/transactions" },
  { feature: "reports", label: "Reports", href: "/reports" },
  { feature: "inventory_closing", label: "Inventory Closing", href: "/inventory" },
  { feature: "manual_cash_entry", label: "Cash Entry", href: "/cash" },
  { feature: "configuration", label: "Settings", href: "/settings" },
];
