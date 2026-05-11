"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { auditLogId, type TransactionId } from "@/types/_brand";
import {
  closePeriod,
  ClosingHashError,
} from "@/lib/closing/closePeriod";
import { useMutationsStore } from "@/stores/useMutationsStore";
import { useSessionStore } from "@/stores/useSessionStore";
import { ariaAmountLabel, formatAmount } from "@/lib/format";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3;

interface CloseConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  period: string;
  totals: { revenue: number; expense: number; netProfit: number };
  txIdsToLock: TransactionId[];
  currency: string;
}

// 3-step wizard:
//   Step 1: summary (period, totals, # txns to lock)
//   Step 2: hash preview (calls closePeriod() async)
//   Step 3: success (atomic mutation already applied)
// Atomic write happens between Step 2 and Step 3 so user can review the
// hash before committing.
export function CloseConfirmationModal({
  isOpen,
  onClose,
  period,
  totals,
  txIdsToLock,
  currency,
}: CloseConfirmationModalProps) {
  const titleId = useId();
  const [step, setStep] = useState<Step>(1);
  const [hash, setHash] = useState<string | null>(null);
  const [closedAt, setClosedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  const router = useRouter();
  const currentUserId = useSessionStore((s) => s.currentUserId);
  const applyClose = useMutationsStore((s) => s.applyClose);

  const reset = () => {
    setStep(1);
    setHash(null);
    setClosedAt(null);
    setError(null);
    setWorking(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleNextToHash = async () => {
    setError(null);
    setWorking(true);
    try {
      const result = await closePeriod({
        period,
        totals,
        closedBy: currentUserId,
      });
      setHash(result.hash);
      setClosedAt(result.closedAt);
      setStep(2);
    } catch (e) {
      setError(
        e instanceof ClosingHashError
          ? e.message
          : "Unexpected error generating closing hash.",
      );
    } finally {
      setWorking(false);
    }
  };

  const handleConfirm = () => {
    if (!hash || !closedAt) return;
    applyClose({
      period,
      hash,
      closedAt,
      closedBy: currentUserId,
      txIdsToLock,
      auditEntry: {
        id: auditLogId(`aud_close_${period}_${Date.now()}`),
        entityType: "period_closing",
        entityId: period,
        action: "close",
        oldValue: { status: "ready" },
        newValue: { status: "closed", closingHash: hash },
        performedBy: currentUserId,
        performedAt: closedAt,
      },
    });
    setStep(3);
    // Trigger Server Component re-fetch so any UI subscribed to URL state
    // (status badges that don't read mutations store) sees fresh data.
    // Mutation-aware Client Components update immediately via store
    // subscription regardless.
    router.refresh();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      titleId={titleId}
      className="w-[560px] max-w-[92vw]"
    >
      <ol className="flex gap-px bg-[--color-border] border-b border-[--color-border]">
        <StepIndicator label="01 · Summary" step={1} currentStep={step} />
        <StepIndicator
          label="02 · Hash preview"
          step={2}
          currentStep={step}
        />
        <StepIndicator label="03 · Confirm" step={3} currentStep={step} />
      </ol>

      <div className="px-8 py-8">
        <h2 id={titleId} className="font-display text-[24px] mb-6">
          Close & lock {period}
        </h2>

        {step === 1 && (
          <SummaryStep
            totals={totals}
            currency={currency}
            txCount={txIdsToLock.length}
            period={period}
          />
        )}
        {step === 2 && hash && closedAt && (
          <HashPreviewStep hash={hash} closedAt={closedAt} />
        )}
        {step === 3 && hash && (
          <SuccessStep period={period} hash={hash} txCount={txIdsToLock.length} />
        )}

        {error && (
          <div className="mt-4 rounded-sm border border-[--color-danger]/40 bg-[--color-danger]/10 px-3 py-2 text-[12px] text-[--color-danger]">
            {error}
          </div>
        )}
      </div>

      <footer className="flex items-center justify-end gap-3 border-t border-[--color-border] px-8 py-4">
        {step === 1 && (
          <>
            <button
              type="button"
              onClick={handleClose}
              className="text-[13px] text-[--color-foreground-muted] hover:text-[--color-foreground] px-4 py-3"
            >
              Cancel
            </button>
            <Button
              variant="default"
              onClick={handleNextToHash}
              disabled={working}
            >
              {working ? "Generating…" : "Next: generate hash"}
            </Button>
          </>
        )}
        {step === 2 && (
          <>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setHash(null);
                setClosedAt(null);
              }}
              className="text-[13px] text-[--color-foreground-muted] hover:text-[--color-foreground] px-4 py-3"
            >
              Back
            </button>
            <Button variant="accent" onClick={handleConfirm}>
              Close & lock
            </Button>
          </>
        )}
        {step === 3 && (
          <Button variant="default" onClick={handleClose}>
            Done
          </Button>
        )}
      </footer>
    </Modal>
  );
}

function StepIndicator({
  label,
  step,
  currentStep,
}: {
  label: string;
  step: Step;
  currentStep: Step;
}) {
  const isActive = step === currentStep;
  const isPast = step < currentStep;
  return (
    <li
      className={cn(
        "flex-1 px-4 py-2.5 text-[11px] uppercase tracking-[0.12em]",
        isActive && "bg-[--color-surface] text-[--color-foreground]",
        isPast && "bg-[--color-surface-muted] text-[--color-foreground-muted]",
        !isActive &&
          !isPast &&
          "bg-[--color-surface-sunken] text-[--color-foreground-muted]",
      )}
    >
      {label}
    </li>
  );
}

function SummaryStep({
  totals,
  currency,
  txCount,
  period,
}: {
  totals: { revenue: number; expense: number; netProfit: number };
  currency: string;
  txCount: number;
  period: string;
}) {
  return (
    <div className="space-y-5">
      <p className="text-[13px] leading-relaxed text-[--color-foreground-muted]">
        Closing {period} will lock <span className="num">{txCount}</span>{" "}
        transactions, generate an immutable SHA-256 snapshot hash, and create
        an audit log entry. This action cannot be undone except by an Owner
        reopening the period.
      </p>
      <dl className="grid grid-cols-3 gap-x-6 gap-y-3 border border-[--color-border] p-4">
        <SummaryRow
          label="Total revenue"
          value={formatAmount(totals.revenue)}
          aria={ariaAmountLabel("Total revenue", totals.revenue, currency)}
        />
        <SummaryRow
          label="Total expense"
          value={formatAmount(totals.expense)}
          aria={ariaAmountLabel("Total expense", totals.expense, currency)}
        />
        <SummaryRow
          label="Net profit"
          value={formatAmount(totals.netProfit)}
          aria={ariaAmountLabel("Net profit", totals.netProfit, currency)}
          isNegative={totals.netProfit < 0}
        />
      </dl>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  aria,
  isNegative,
}: {
  label: string;
  value: string;
  aria: string;
  isNegative?: boolean;
}) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.12em] text-[--color-foreground-muted] mb-1">
        {label}
      </dt>
      <dd
        aria-label={aria}
        className={cn(
          "kpi-secondary text-[22px] tabular-nums",
          isNegative && "text-[--color-neg]",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function HashPreviewStep({
  hash,
  closedAt,
}: {
  hash: string;
  closedAt: string;
}) {
  return (
    <div className="space-y-5">
      <p className="text-[13px] leading-relaxed text-[--color-foreground-muted]">
        Closing hash generated. Review before final commit. The same input
        always produces the same hash — this enables future integrity
        verification.
      </p>
      <dl className="space-y-4">
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[--color-foreground-muted] mb-1">
            Closed at
          </dt>
          <dd className="num text-[12px]">{closedAt}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.12em] text-[--color-foreground-muted] mb-1">
            SHA-256 closing hash
          </dt>
          <dd>
            <code className="num text-[14px] block px-4 py-3 bg-[--color-surface-sunken] border border-[--color-border] break-all leading-relaxed">
              {hash}
            </code>
          </dd>
        </div>
      </dl>
    </div>
  );
}

function SuccessStep({
  period,
  hash,
  txCount,
}: {
  period: string;
  hash: string;
  txCount: number;
}) {
  return (
    <div className="space-y-4">
      <p className="font-display text-[20px]">
        Period {period} closed and locked.
      </p>
      <p className="text-[13px] leading-relaxed text-[--color-foreground-muted]">
        Snapshot hash:{" "}
        <code className="num text-[12px] text-[--color-foreground]">
          {hash.slice(0, 16)}…
        </code>
      </p>
      <p className="text-[12px] leading-relaxed text-[--color-foreground-muted]">
        <span className="num">{txCount}</span> transactions are now read-only.
        Audit log entry created.
      </p>
    </div>
  );
}
