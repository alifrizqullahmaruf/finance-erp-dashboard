import { getDummyDataset } from "@/data";
import {
  aggregate,
  detectBlockers,
  readinessScore,
} from "@/lib/closing";
import { resolvePeriod } from "@/lib/closing/period-resolver";
import { AccountUploadStatus } from "@/components/closing/AccountUploadStatus";
import { BlockingValidationsPanel } from "@/components/closing/BlockingValidationsPanel";
import { ClosePeriodAction } from "@/components/closing/ClosePeriodAction";
import { ClosingHeader } from "@/components/closing/ClosingHeader";
import { PeriodTimeline } from "@/components/closing/PeriodTimeline";
import { SecondaryKpiGrid } from "@/components/closing/SecondaryKpiGrid";
import { Triptych } from "@/components/closing/Triptych";

// Server Component. Reads searchParams.period (Promise unwrap per Next 16),
// runs pure aggregation/blocker/score functions, passes plain values to
// downstream components (mostly Server, a few Client). Client Components
// for interactivity: PeriodSelector, Tooltip (hero score), and (Phase 5)
// ClosePeriodAction.
export default async function ClosingPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const { period: requested } = await searchParams;
  const dataset = getDummyDataset();
  const period = resolvePeriod(requested, dataset.periodClosings);

  const allPeriods = [...dataset.periodClosings]
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((p) => p.period);

  const kpis = aggregate({
    period,
    accounts: dataset.accounts,
    transactions: dataset.transactions,
    csvUploads: dataset.csvUploads,
    transferMatches: dataset.transferMatches,
    inventoryClosings: dataset.inventoryClosings,
    periodClosings: dataset.periodClosings,
    baseCurrency: dataset.business.baseCurrency,
  });

  const blockers = detectBlockers({
    period,
    accounts: dataset.accounts,
    transactions: dataset.transactions,
    csvUploads: dataset.csvUploads,
    transferMatches: dataset.transferMatches,
    inventoryClosings: dataset.inventoryClosings,
  });

  const score = readinessScore(blockers);

  const periodTxIds = dataset.transactions
    .filter((t) => t.date.startsWith(period))
    .map((t) => t.id);
  const blockerCount = blockers.filter((b) => b.status === "blocking").length;

  return (
    <div className="flex min-w-0 flex-col">
      <ClosingHeader
        period={period}
        status={kpis.periodStatus}
        allPeriods={allPeriods}
        closeAction={
          <ClosePeriodAction
            period={period}
            status={kpis.periodStatus}
            totals={{
              revenue: kpis.totalRevenue,
              expense: kpis.totalExpense,
              netProfit: kpis.netProfit,
            }}
            txIdsToLock={periodTxIds}
            currency={kpis.currency}
            blockerCount={blockerCount}
          />
        }
      />
      <Triptych
        netProfit={kpis.netProfit}
        cashBalance={kpis.cashBalance}
        readinessScore={score}
        blockers={blockers}
        currency={kpis.currency}
      />
      <BlockingValidationsPanel blockers={blockers} canActOnCtas={true} />
      <PeriodTimeline
        closings={dataset.periodClosings}
        selectedPeriod={period}
      />
      <SecondaryKpiGrid kpis={kpis} />
      <AccountUploadStatus
        accounts={dataset.accounts}
        uploads={dataset.csvUploads}
        period={period}
      />
    </div>
  );
}
