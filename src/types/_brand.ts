// Branded ID types — compile-time only, zero runtime cost.
// Prevents passing AccountId where TransactionId is expected, etc.

type Brand<T, B> = T & { readonly __brand: B };

export type UserId = Brand<string, "UserId">;
export type BusinessId = Brand<string, "BusinessId">;
export type AccountId = Brand<string, "AccountId">;
export type CSVUploadId = Brand<string, "CSVUploadId">;
export type TransactionId = Brand<string, "TransactionId">;
export type CategoryId = Brand<string, "CategoryId">;
export type CategorizationRuleId = Brand<string, "CategorizationRuleId">;
export type TransferMatchId = Brand<string, "TransferMatchId">;
export type InventoryClosingId = Brand<string, "InventoryClosingId">;
export type PeriodClosingId = Brand<string, "PeriodClosingId">;
export type AuditLogId = Brand<string, "AuditLogId">;

// Cast helpers — used by dummy data factories.
export const userId = (s: string): UserId => s as UserId;
export const businessId = (s: string): BusinessId => s as BusinessId;
export const accountId = (s: string): AccountId => s as AccountId;
export const csvUploadId = (s: string): CSVUploadId => s as CSVUploadId;
export const transactionId = (s: string): TransactionId => s as TransactionId;
export const categoryId = (s: string): CategoryId => s as CategoryId;
export const categorizationRuleId = (s: string): CategorizationRuleId =>
  s as CategorizationRuleId;
export const transferMatchId = (s: string): TransferMatchId =>
  s as TransferMatchId;
export const inventoryClosingId = (s: string): InventoryClosingId =>
  s as InventoryClosingId;
export const periodClosingId = (s: string): PeriodClosingId =>
  s as PeriodClosingId;
export const auditLogId = (s: string): AuditLogId => s as AuditLogId;
