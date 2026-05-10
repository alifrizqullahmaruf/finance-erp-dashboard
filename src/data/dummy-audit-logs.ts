import { auditLogId, userId } from "@/types/_brand";
import type { AuditAction, AuditLog } from "@/types/audit";
import { dateInMonth, intBetween, monthsSpan, pick, seededRng } from "./_seed";

const ENTITY_TYPES = [
  "transaction",
  "csv_upload",
  "categorization_rule",
  "category",
  "account",
  "period_closing",
  "inventory_closing",
] as const;

const ACTIONS: AuditAction[] = [
  "create",
  "update",
  "update",
  "update",
  "delete",
  "close",
  "reopen",
];

// 100 audit log entries spanning the rolling 12-month window.
export function getDummyAuditLogs(seed = 42): AuditLog[] {
  const rng = seededRng(seed);
  const months = monthsSpan();
  const users = [userId("user_00001"), userId("user_00002")];
  const out: AuditLog[] = [];

  for (let i = 1; i <= 100; i++) {
    const period = pick(rng, months);
    const date = dateInMonth(rng, period);
    const action = pick(rng, ACTIONS);
    const entityType = pick(rng, ENTITY_TYPES);
    const entityId = `${entityType.slice(0, 3)}_${String(intBetween(rng, 1, 999)).padStart(5, "0")}`;
    out.push({
      id: auditLogId(`aud_${String(i).padStart(5, "0")}`),
      entityType,
      entityId,
      action,
      oldValue: action === "create" ? undefined : { state: "previous" },
      newValue: action === "delete" ? undefined : { state: "current" },
      performedBy: pick(rng, users),
      performedAt: `${date}T${String(intBetween(rng, 8, 22)).padStart(2, "0")}:${String(intBetween(rng, 0, 59)).padStart(2, "0")}:00.000Z`,
    });
  }
  return out.sort((a, b) => a.performedAt.localeCompare(b.performedAt));
}
