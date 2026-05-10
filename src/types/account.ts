import type { AccountId, CSVUploadId, UserId } from "./_brand";

export type AccountType =
  | "bank"
  | "credit_card"
  | "wallet"
  | "marketplace"
  | "cash"
  | "receivable"
  | "expense"
  | "other";

export interface Account {
  id: AccountId;
  name: string;
  type: AccountType;
  currency: string;
  openingBalance: number;
  currentBalance: number;
  isRequiredForClosing: boolean;
  isActive: boolean;
}

export type UploadStatus =
  | "not_uploaded"
  | "uploaded"
  | "validated"
  | "warning"
  | "error"
  | "duplicate";

export interface CSVUpload {
  id: CSVUploadId;
  accountId: AccountId;
  fileName: string;
  templateName: string;
  sourceUid: string; // SHA-256 mock
  period: string; // ISO YYYY-MM
  uploadedAt: string; // ISO datetime
  uploadedBy: UserId;
  status: UploadStatus;
  rowCount: number;
  validationMessages: string[];
}
