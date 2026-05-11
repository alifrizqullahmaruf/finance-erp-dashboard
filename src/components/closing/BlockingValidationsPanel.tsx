"use client";

import Link from "next/link";
import { AlertTriangle, Check, Circle } from "lucide-react";
import type { Blocker } from "@/lib/closing/blockers";
import { useSessionStore } from "@/stores/useSessionStore";
import { useMutationsStore } from "@/stores/useMutationsStore";
import { cn } from "@/lib/utils";

interface BlockingValidationsPanelProps {
  blockers: Blocker[];
  period: string; // for closed-state override via mutations store
}

// 6 blocker rows. Status icon + label + count + CTA-link. Amber for blocking
// (NOT red — red is reserved for negative numbers and a single "error"
// account upload status), moss for resolved. Row borders are STRUCTURAL
// list separators, not decorative rules.
export function BlockingValidationsPanel({
  blockers,
  period,
}: BlockingValidationsPanelProps) {
  const role = useSessionStore((s) => s.currentRole);
  const isClosedByMutation = useMutationsStore((s) =>
    s.closedPeriods.has(period),
  );

  // Closed periods have no actionable blockers — show all resolved.
  // Viewer never has CTAs (deny upload/review/transactions edit).
  const effectiveBlockers = isClosedByMutation
    ? blockers.map((b) => ({ ...b, status: "resolved" as const, count: 0 }))
    : blockers;
  const canActOnCtas = role !== "viewer" && !isClosedByMutation;
  const unresolvedCount = effectiveBlockers.filter(
    (b) => b.status === "blocking",
  ).length;

  return (
    <section className="border border-[--color-border] bg-[--color-surface] mt-10">
      <header className="flex items-baseline justify-between border-b border-[--color-border] px-6 py-3">
        <h2 className="font-display text-[20px]">Blocking validations</h2>
        <span className="num text-[12px] text-[--color-foreground-muted]">
          {unresolvedCount} of {effectiveBlockers.length}
        </span>
      </header>
      <ol>
        {effectiveBlockers.map((b) => (
          <li
            key={b.category}
            className="grid grid-cols-[20px_1fr_auto_auto] items-center gap-4 border-b border-[--color-border] px-6 py-4 last:border-b-0"
          >
            <BlockerIcon status={b.status} />
            <span className="font-sans text-[14px] text-[--color-foreground]">
              {b.label}
            </span>
            <span
              className={cn(
                "num text-[13px]",
                b.status === "blocking"
                  ? "text-[--color-foreground]"
                  : "text-[--color-foreground-muted]",
              )}
            >
              {b.status === "blocking"
                ? `${b.count} left`
                : b.status === "resolved"
                  ? "ok"
                  : "—"}
            </span>
            {canActOnCtas ? (
              <Link
                href={b.ctaHref}
                className="text-[12px] uppercase tracking-[0.08em] text-[--color-accent] hover:text-[--color-accent-emphasis] hover:underline underline-offset-4"
              >
                {b.ctaLabel} →
              </Link>
            ) : (
              <span aria-hidden className="text-[12px] text-transparent">
                {b.ctaLabel}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function BlockerIcon({ status }: { status: Blocker["status"] }) {
  if (status === "resolved") {
    return (
      <Check
        size={16}
        strokeWidth={1.5}
        className="text-[--color-pos]"
        aria-label="Resolved"
      />
    );
  }
  if (status === "blocking") {
    return (
      <AlertTriangle
        size={16}
        strokeWidth={1.5}
        className="text-[--color-warning]"
        aria-label="Blocking"
      />
    );
  }
  return (
    <Circle
      size={16}
      strokeWidth={1.5}
      className="text-[--color-foreground-muted]"
      aria-label="Not started"
    />
  );
}
