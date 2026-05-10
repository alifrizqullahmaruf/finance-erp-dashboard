"use client";

import { create } from "zustand";
import type { TransactionId, UserId } from "@/types/_brand";
import type { AuditLog } from "@/types/audit";

export interface PeriodOverride {
  status: "closed";
  closingHash: string;
  closedAt: string;
  closedBy: UserId;
}

export interface ApplyCloseInput {
  period: string;
  hash: string;
  closedAt: string;
  closedBy: UserId;
  txIdsToLock: TransactionId[];
  auditEntry: AuditLog;
}

interface MutationsState {
  closedPeriods: Map<string, PeriodOverride>;
  lockedTxIds: Set<TransactionId>;
  auditAppended: AuditLog[];
  applyClose: (input: ApplyCloseInput) => void;
  applyReopen: (period: string) => void;
}

// CRITICAL: every Map/Set mutation MUST produce a new reference.
// `state.closedPeriods.set(...)` directly will not trigger subscribers.
// Always: `new Map(state.closedPeriods).set(...)`.
export const useMutationsStore = create<MutationsState>((set) => ({
  closedPeriods: new Map(),
  lockedTxIds: new Set(),
  auditAppended: [],

  applyClose: (input) =>
    set((state) => {
      // Idempotent: if period already closed, no-op.
      if (state.closedPeriods.has(input.period)) return state;

      const closedPeriods = new Map(state.closedPeriods).set(input.period, {
        status: "closed",
        closingHash: input.hash,
        closedAt: input.closedAt,
        closedBy: input.closedBy,
      });
      const lockedTxIds = new Set(state.lockedTxIds);
      input.txIdsToLock.forEach((id) => lockedTxIds.add(id));
      return {
        closedPeriods,
        lockedTxIds,
        auditAppended: [...state.auditAppended, input.auditEntry],
      };
    }),

  // Stub for future "Owner reopen period" workflow (PRD §6.1).
  // Not wired into UI in slice 7 — intentionally unreachable.
  applyReopen: (period) =>
    set((state) => {
      if (!state.closedPeriods.has(period)) return state;
      const closedPeriods = new Map(state.closedPeriods);
      closedPeriods.delete(period);
      return { closedPeriods };
    }),
}));
