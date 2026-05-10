import type { AuditLog } from "@/types/audit";
import type { PeriodClosing } from "@/types/report";
import type { Transaction } from "@/types/transaction";
import type { useMutationsStore } from "@/stores/useMutationsStore";

type MutationsState = ReturnType<typeof useMutationsStore.getState>;

// Lazy-merge: immutable seed data + mutation deltas. Avoid loading 10k
// transactions into the store. Read functions merge on demand. Cheap
// because deltas are small (one entry per closed period, locked tx ID set).

export function mergePeriodClosings(
  seed: readonly PeriodClosing[],
  state: Pick<MutationsState, "closedPeriods">,
): PeriodClosing[] {
  if (state.closedPeriods.size === 0) return [...seed];
  return seed.map((p) => {
    const override = state.closedPeriods.get(p.period);
    if (!override) return p;
    return {
      ...p,
      status: override.status,
      closingHash: override.closingHash,
      closedAt: override.closedAt,
      closedBy: override.closedBy,
    };
  });
}

export function mergeTransactions(
  seed: readonly Transaction[],
  state: Pick<MutationsState, "lockedTxIds">,
): Transaction[] {
  if (state.lockedTxIds.size === 0) return [...seed];
  return seed.map((t) =>
    state.lockedTxIds.has(t.id) ? { ...t, status: "locked" as const } : t,
  );
}

export function mergeAuditLogs(
  seed: readonly AuditLog[],
  state: Pick<MutationsState, "auditAppended">,
): AuditLog[] {
  if (state.auditAppended.length === 0) return [...seed];
  return [...seed, ...state.auditAppended].sort((a, b) =>
    a.performedAt.localeCompare(b.performedAt),
  );
}
