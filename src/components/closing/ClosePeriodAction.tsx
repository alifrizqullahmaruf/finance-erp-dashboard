"use client";

import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/permissions";
import { useMutationsStore } from "@/stores/useMutationsStore";
import { useSessionStore } from "@/stores/useSessionStore";
import type { TransactionId } from "@/types/_brand";
import type { PeriodClosingStatus } from "@/types/report";
import { CloseConfirmationModal } from "./CloseConfirmationModal";
import { LockedBadge } from "./LockedBadge";

interface ClosePeriodActionProps {
  period: string;
  status: PeriodClosingStatus;
  totals: { revenue: number; expense: number; netProfit: number };
  txIdsToLock: TransactionId[];
  currency: string;
  blockerCount: number;
}

// Owner-only action button for closing a ready period. Hidden for admin
// (PRD §7 marks Close Period as "No/Optional" — MVP deny). Viewer never
// reaches this branch via permissions.
//
// Effective status check: read mutationsStore so a just-closed period
// updates the UI immediately without waiting for router refresh.
export function ClosePeriodAction({
  period,
  status,
  totals,
  txIdsToLock,
  currency,
  blockerCount,
}: ClosePeriodActionProps) {
  const role = useSessionStore((s) => s.currentRole);
  const closedPeriods = useMutationsStore(
    useShallow((s) => s.closedPeriods),
  );
  const [open, setOpen] = useState(false);

  const effectiveStatus: PeriodClosingStatus = closedPeriods.has(period)
    ? "closed"
    : status;

  if (!can(role, "close_period")) return null;

  if (effectiveStatus === "closed") {
    return <LockedBadge />;
  }

  if (effectiveStatus !== "ready") {
    return null;
  }

  const blocked = blockerCount > 0;

  return (
    <>
      <Button
        variant="accent"
        disabled={blocked}
        title={
          blocked
            ? `Resolve ${blockerCount} blocker${blockerCount === 1 ? "" : "s"} first`
            : undefined
        }
        onClick={() => setOpen(true)}
      >
        Close period
      </Button>
      <CloseConfirmationModal
        isOpen={open}
        onClose={() => setOpen(false)}
        period={period}
        totals={totals}
        txIdsToLock={txIdsToLock}
        currency={currency}
      />
    </>
  );
}
