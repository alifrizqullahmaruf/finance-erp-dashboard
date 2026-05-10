import type { AuditLogId, UserId } from "./_brand";

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "close"
  | "reopen";

export interface AuditLog {
  id: AuditLogId;
  entityType: string;
  entityId: string;
  action: AuditAction;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  performedBy: UserId;
  performedAt: string;
}
