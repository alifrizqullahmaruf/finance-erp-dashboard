import type {
  AccountId,
  CategoryId,
  CategorizationRuleId,
  CSVUploadId,
  TransactionId,
  TransferMatchId,
} from "./_brand";

export type TransactionType = "income" | "expense" | "transfer";
export type TransactionStatus = "draft" | "posted" | "review" | "locked";
export type ReconciliationStatus =
  | "unreconciled"
  | "matched"
  | "discrepancy";

export interface Transaction {
  id: TransactionId;
  date: string; // ISO YYYY-MM-DD
  accountId: AccountId;
  description: string;
  merchant?: string;
  amount: number; // signed: positive=inflow, negative=outflow
  currency: string;
  type: TransactionType;
  categoryId?: CategoryId;
  aiSuggestedCategoryId?: CategoryId;
  aiConfidence?: number; // 0..1
  transferMatchId?: TransferMatchId;
  reconciliationStatus: ReconciliationStatus;
  sourceUploadId?: CSVUploadId;
  status: TransactionStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type CategoryType =
  | "income"
  | "expense"
  | "asset"
  | "liability"
  | "equity";

export interface Category {
  id: CategoryId;
  name: string;
  type: CategoryType;
  parentId?: CategoryId;
  reportMapping: string; // e.g. "P&L:Revenue:Sales"
  isActive: boolean;
}

export type RuleCondition =
  | "description_contains"
  | "merchant_equals"
  | "amount_equals"
  | "account_equals";

export interface CategorizationRule {
  id: CategorizationRuleId;
  name: string;
  condition: RuleCondition;
  value: string;
  categoryId: CategoryId;
  priority: number;
  isActive: boolean;
  createdFromCorrection: boolean;
}

export type TransferMatchStatus = "suggested" | "confirmed" | "rejected";

export interface TransferMatch {
  id: TransferMatchId;
  sourceTransactionId: TransactionId;
  targetTransactionId: TransactionId;
  confidence: number; // 0..1
  matchedBy: "system" | "manual";
  status: TransferMatchStatus;
}
