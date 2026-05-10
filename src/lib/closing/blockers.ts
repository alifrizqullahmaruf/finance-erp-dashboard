import type { Account, CSVUpload, UploadStatus } from "@/types/account";
import type { InventoryClosing } from "@/types/inventory";
import type { Transaction, TransferMatch } from "@/types/transaction";

export type BlockerCategory =
  | "required_accounts_missing"
  | "uncategorized_transactions"
  | "unresolved_discrepancies"
  | "pending_transfer_matches"
  | "inventory_closing_incomplete"
  | "balance_continuity_failed";

export type BlockerStatus = "resolved" | "blocking" | "not_started";

export interface Blocker {
  category: BlockerCategory;
  label: string;
  count: number;
  status: BlockerStatus;
  ctaLabel: string;
  ctaHref: string;
}

export interface BlockerInput {
  period: string;
  accounts: Account[];
  transactions: Transaction[];
  csvUploads: CSVUpload[];
  transferMatches: TransferMatch[];
  inventoryClosings: InventoryClosing[];
}

const VALID_UPLOAD_STATUSES: ReadonlySet<UploadStatus> = new Set([
  "uploaded",
  "validated",
  "warning",
]);

export function detectBlockers(input: BlockerInput): Blocker[] {
  const periodTxs = input.transactions.filter((t) =>
    t.date.startsWith(input.period),
  );

  const uploadedAccountIds = new Set(
    input.csvUploads
      .filter(
        (u) =>
          u.period === input.period && VALID_UPLOAD_STATUSES.has(u.status),
      )
      .map((u) => u.accountId),
  );
  const requiredAccounts = input.accounts.filter(
    (a) => a.isRequiredForClosing && a.isActive,
  );
  const missingRequiredCount = requiredAccounts.filter(
    (a) => !uploadedAccountIds.has(a.id),
  ).length;

  const uncategorizedCount = periodTxs.filter((t) => !t.categoryId).length;

  const discrepancyCount = periodTxs.filter(
    (t) => t.reconciliationStatus === "discrepancy",
  ).length;

  const pendingMatchCount = input.transferMatches.filter(
    (m) => m.status === "suggested",
  ).length;

  const inventoryClosing = input.inventoryClosings.find(
    (i) => i.period === input.period,
  );
  const inventoryIncomplete =
    !inventoryClosing || inventoryClosing.validationStatus === "critical";

  const balanceWarnings = input.csvUploads.filter(
    (u) =>
      u.period === input.period &&
      (u.status === "warning" || u.status === "error"),
  ).length;

  return [
    {
      category: "required_accounts_missing",
      label: "Required accounts uploaded",
      count: missingRequiredCount,
      status: missingRequiredCount === 0 ? "resolved" : "blocking",
      ctaLabel: "Upload",
      ctaHref: `/upload?period=${input.period}`,
    },
    {
      category: "uncategorized_transactions",
      label: "Transactions categorized",
      count: uncategorizedCount,
      status: uncategorizedCount === 0 ? "resolved" : "blocking",
      ctaLabel: "Review",
      ctaHref: `/review?period=${input.period}`,
    },
    {
      category: "unresolved_discrepancies",
      label: "Discrepancies resolved",
      count: discrepancyCount,
      status: discrepancyCount === 0 ? "resolved" : "blocking",
      ctaLabel: "Reconcile",
      ctaHref: `/transactions?period=${input.period}&filter=discrepancy`,
    },
    {
      category: "pending_transfer_matches",
      label: "Transfer matches confirmed",
      count: pendingMatchCount,
      status: pendingMatchCount === 0 ? "resolved" : "blocking",
      ctaLabel: "Match",
      ctaHref: `/transactions?period=${input.period}&filter=transfer`,
    },
    {
      category: "inventory_closing_incomplete",
      label: "Inventory closing complete",
      count: inventoryIncomplete ? 1 : 0,
      status: inventoryIncomplete ? "blocking" : "resolved",
      ctaLabel: "Inventory",
      ctaHref: `/inventory?period=${input.period}`,
    },
    {
      category: "balance_continuity_failed",
      label: "Balance continuity passed",
      count: balanceWarnings,
      status: balanceWarnings === 0 ? "resolved" : "blocking",
      ctaLabel: "Verify",
      ctaHref: `/upload?period=${input.period}&filter=warning`,
    },
  ];
}
