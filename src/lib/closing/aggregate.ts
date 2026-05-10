import type {
  Account,
  AccountType,
  CSVUpload,
  UploadStatus,
} from "@/types/account";
import type { InventoryClosing } from "@/types/inventory";
import type {
  PeriodClosing,
  PeriodClosingStatus,
} from "@/types/report";
import type { Transaction, TransferMatch } from "@/types/transaction";

export interface ClosingKpis {
  // Hero (paired with readinessScore from score.ts)
  netProfit: number;
  cashBalance: number;

  // Secondary 9
  totalRevenue: number;
  totalExpense: number;
  unmatchedTransactions: number;
  uncategorizedTransactions: number;
  discrepancyAmount: number;
  accountsUploaded: number;
  inventoryCOGS: number;
  grossMargin: number; // 0..1
  workingCapital: number;

  // Meta
  periodStatus: PeriodClosingStatus;
  totalAccountsRequired: number;
  currency: string;
}

export interface AggregateInput {
  period: string;
  accounts: Account[];
  transactions: Transaction[];
  csvUploads: CSVUpload[];
  transferMatches: TransferMatch[];
  inventoryClosings: InventoryClosing[];
  periodClosings: PeriodClosing[];
  baseCurrency: string;
}

const LIQUID_TYPES: ReadonlySet<AccountType> = new Set([
  "cash",
  "bank",
  "wallet",
]);
const VALID_UPLOAD_STATUSES: ReadonlySet<UploadStatus> = new Set([
  "uploaded",
  "validated",
  "warning",
]);

export function aggregate(input: AggregateInput): ClosingKpis {
  const periodTxs = input.transactions.filter((t) =>
    t.date.startsWith(input.period),
  );

  const totalRevenue = periodTxs
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Math.abs(t.amount), 0);

  const totalExpense = periodTxs
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Math.abs(t.amount), 0);

  const netProfit = totalRevenue - totalExpense;

  const cashBalance = input.accounts
    .filter((a) => a.isActive && LIQUID_TYPES.has(a.type))
    .reduce((s, a) => s + a.currentBalance, 0);

  const confirmedMatchTxIds = new Set(
    input.transferMatches
      .filter((m) => m.status === "confirmed")
      .flatMap((m) => [m.sourceTransactionId, m.targetTransactionId]),
  );
  const unmatchedTransactions = periodTxs.filter(
    (t) => t.type === "transfer" && !confirmedMatchTxIds.has(t.id),
  ).length;

  const uncategorizedTransactions = periodTxs.filter(
    (t) => !t.categoryId,
  ).length;

  const periodClosing = input.periodClosings.find(
    (p) => p.period === input.period,
  );
  const discrepancyAmount = periodClosing?.discrepancyAmount ?? 0;

  const uploadedAccountIds = new Set(
    input.csvUploads
      .filter(
        (u) =>
          u.period === input.period && VALID_UPLOAD_STATUSES.has(u.status),
      )
      .map((u) => u.accountId),
  );
  const accountsUploaded = uploadedAccountIds.size;
  const totalAccountsRequired = input.accounts.filter(
    (a) => a.isRequiredForClosing && a.isActive,
  ).length;

  const inventoryClosing = input.inventoryClosings.find(
    (i) => i.period === input.period,
  );
  const inventoryCOGS = inventoryClosing?.cogs ?? 0;
  const grossMargin = inventoryClosing?.grossMargin ?? 0;

  // Working capital proxy: liquid cash + inventory value at period end.
  // Real model would also subtract payables; deferred to future enhancement.
  const workingCapital =
    cashBalance + (inventoryClosing?.closingInventory ?? 0);

  return {
    netProfit,
    cashBalance,
    totalRevenue,
    totalExpense,
    unmatchedTransactions,
    uncategorizedTransactions,
    discrepancyAmount,
    accountsUploaded,
    inventoryCOGS,
    grossMargin,
    workingCapital,
    periodStatus: periodClosing?.status ?? "open",
    totalAccountsRequired,
    currency: input.baseCurrency,
  };
}
