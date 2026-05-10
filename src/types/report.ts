import type { PeriodClosingId, UserId } from "./_brand";

export type PeriodClosingStatus =
  | "open"
  | "in_progress"
  | "ready"
  | "blocked"
  | "closed";

export interface PeriodClosing {
  id: PeriodClosingId;
  period: string; // YYYY-MM
  status: PeriodClosingStatus;
  totalRevenue: number;
  totalExpense: number;
  netProfit: number;
  discrepancyAmount: number;
  closingHash?: string; // SHA-256 mock
  closedAt?: string;
  closedBy?: UserId;
}

// Sub-report identifiers per PRD §9.5 (12 reports)
export type ReportKey =
  | "pnl_per_entity"
  | "pnl_per_brand"
  | "pnl_consolidated"
  | "cashflow_per_account"
  | "msi_receivables_calendar"
  | "bank_reconciliation"
  | "marketplace_fees"
  | "working_capital"
  | "brother_account_balance"
  | "expense_by_category"
  | "revenue_by_channel"
  | "inventory_and_cogs";
