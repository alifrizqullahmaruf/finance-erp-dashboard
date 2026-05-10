// Master accessor for the full deterministic dummy dataset.
// Heavy generators (10k transactions) are exported as functions so consumers
// can dynamic-import to keep the initial layout bundle slim.

import type { User } from "@/types/user";
import type { Business } from "@/types/business";
import type { Account, CSVUpload } from "@/types/account";
import type {
  Category,
  CategorizationRule,
  Transaction,
  TransferMatch,
} from "@/types/transaction";
import type { InventoryClosing } from "@/types/inventory";
import type { PeriodClosing } from "@/types/report";
import type { AuditLog } from "@/types/audit";
import type { CSVTemplate } from "./dummy-csv-templates";

import { getDummyUsers } from "./dummy-users";
import { getDummyBusiness } from "./dummy-business";
import { getDummyAccounts } from "./dummy-accounts";
import { getDummyCategories } from "./dummy-categories";
import { getDummyCSVTemplates } from "./dummy-csv-templates";
import { getDummyRules } from "./dummy-rules";
import { getDummyCSVUploads } from "./dummy-csv-uploads";
import {
  getDummyTransactions,
  getReviewQueueTransactions,
} from "./dummy-transactions";
import { getDummyTransferMatches } from "./dummy-transfer-matches";
import { getDummyInventoryClosings } from "./dummy-inventory";
import { getDummyPeriodClosings } from "./dummy-period-closings";
import { getDummyAuditLogs } from "./dummy-audit-logs";

export interface DummyDataset {
  users: User[];
  business: Business;
  accounts: Account[];
  categories: Category[];
  csvTemplates: CSVTemplate[];
  rules: CategorizationRule[];
  csvUploads: CSVUpload[];
  transactions: Transaction[];
  reviewQueue: Transaction[];
  transferMatches: TransferMatch[];
  inventoryClosings: InventoryClosing[];
  periodClosings: PeriodClosing[];
  auditLogs: AuditLog[];
}

export function getDummyDataset(seed = 42): DummyDataset {
  const transactions = getDummyTransactions(seed);
  return {
    users: getDummyUsers(),
    business: getDummyBusiness(),
    accounts: getDummyAccounts(),
    categories: getDummyCategories(),
    csvTemplates: getDummyCSVTemplates(),
    rules: getDummyRules(),
    csvUploads: getDummyCSVUploads(seed),
    transactions,
    reviewQueue: getReviewQueueTransactions(seed),
    transferMatches: getDummyTransferMatches(transactions, seed),
    inventoryClosings: getDummyInventoryClosings(seed),
    periodClosings: getDummyPeriodClosings(transactions, seed),
    auditLogs: getDummyAuditLogs(seed),
  };
}

// Re-export individual accessors for slices that need just one slice of data.
export {
  getDummyUsers,
  getDummyBusiness,
  getDummyAccounts,
  getDummyCategories,
  getDummyCSVTemplates,
  getDummyRules,
  getDummyCSVUploads,
  getDummyTransactions,
  getReviewQueueTransactions,
  getDummyTransferMatches,
  getDummyInventoryClosings,
  getDummyPeriodClosings,
  getDummyAuditLogs,
};
