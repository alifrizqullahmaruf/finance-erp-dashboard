import type { Blocker } from "@/lib/closing/blockers";
import {
  ariaAmountLabel,
  ariaScoreLabel,
  formatAmount,
  formatScore,
} from "@/lib/format";
import { Tooltip } from "@/components/ui/Tooltip";
import { ScoreArc } from "./ScoreArc";
import { TriptychKpi } from "./TriptychKpi";

interface TriptychProps {
  netProfit: number;
  cashBalance: number;
  readinessScore: number;
  blockers: Blocker[];
  currency: string;
}

// Signature element: 3 hero KPI in Fraunces 88px Light tabular nums.
// Hairline dividers via gap-px + bg-border (structural, not decorative).
export function Triptych({
  netProfit,
  cashBalance,
  readinessScore,
  blockers,
  currency,
}: TriptychProps) {
  const blockingItems = blockers.filter((b) => b.status === "blocking");

  return (
    <section className="grid grid-cols-3 gap-px bg-[--color-border] border-y border-[--color-border] mt-8 mb-12 max-lg:grid-cols-1 max-lg:gap-0">
      <TriptychKpi
        label="Net Profit"
        display={formatAmount(netProfit)}
        ariaLabel={ariaAmountLabel("Net Profit", netProfit, currency)}
        isNegative={netProfit < 0}
      />
      <TriptychKpi
        label="Cash Balance"
        display={formatAmount(cashBalance)}
        ariaLabel={ariaAmountLabel("Cash Balance", cashBalance, currency)}
        isNegative={cashBalance < 0}
      />
      {/* Score cell: Tooltip wraps the value, footer renders the arc. */}
      <div
        role="group"
        aria-roledescription="key performance indicator"
        className="bg-[--color-surface] px-8 pt-10 pb-12 min-h-[200px] flex flex-col justify-end max-lg:border-b max-lg:border-[--color-border]"
      >
        <p className="text-[11px] uppercase tracking-[0.14em] text-[--color-foreground-muted] font-sans mb-6">
          Closing Readiness
        </p>
        <Tooltip
          content={
            <span>
              {blockingItems.length === 0 ? (
                <span>All 6 categories resolved — period ready to close.</span>
              ) : (
                <>
                  <span className="block mb-1.5 font-medium">
                    {blockingItems.length} blocking
                  </span>
                  <ul className="space-y-0.5">
                    {blockers.map((b) => (
                      <li key={b.category} className="flex justify-between gap-3">
                        <span
                          className={
                            b.status === "blocking"
                              ? "text-[--color-foreground]"
                              : "text-[--color-foreground-muted]"
                          }
                        >
                          {b.label}
                        </span>
                        <span className="num text-[11px]">
                          {b.status === "blocking" ? `${b.count} left` : "ok"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </span>
          }
          position="bottom"
        >
          <p
            aria-label={ariaScoreLabel("Closing Readiness Score", readinessScore)}
            className="kpi-hero"
          >
            {formatScore(readinessScore)}
            <span className="text-[44px] align-top ml-1 text-[--color-foreground-muted]">
              %
            </span>
          </p>
        </Tooltip>
        <div className="mt-3">
          <ScoreArc score={readinessScore} />
        </div>
      </div>
    </section>
  );
}
