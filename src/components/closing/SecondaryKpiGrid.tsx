import type { ClosingKpis } from "@/lib/closing/aggregate";
import {
  ariaAmountLabel,
  ariaCountLabel,
  ariaPercentLabel,
  formatAmount,
  formatCount,
  formatPercent,
} from "@/lib/format";
import { SecondaryKpi } from "./SecondaryKpi";

// 3×3 grid of 9 secondary KPIs. Same hairline-via-gap-px pattern as
// Triptych for visual coherence. Reading order: money rows top, count/
// quality middle, operational metrics bottom.
export function SecondaryKpiGrid({ kpis }: { kpis: ClosingKpis }) {
  return (
    <section className="grid grid-cols-3 gap-px bg-[--color-border] border-y border-[--color-border] mt-12 max-md:grid-cols-1 max-md:gap-0">
      <SecondaryKpi
        label="Total Revenue"
        display={formatAmount(kpis.totalRevenue)}
        ariaLabel={ariaAmountLabel(
          "Total Revenue",
          kpis.totalRevenue,
          kpis.currency,
        )}
      />
      <SecondaryKpi
        label="Total Expenses"
        display={formatAmount(kpis.totalExpense)}
        ariaLabel={ariaAmountLabel(
          "Total Expenses",
          kpis.totalExpense,
          kpis.currency,
        )}
      />
      <SecondaryKpi
        label="Gross Margin"
        display={formatPercent(kpis.grossMargin, 1)}
        ariaLabel={ariaPercentLabel("Gross Margin", kpis.grossMargin)}
      />

      <SecondaryKpi
        label="Unmatched Transactions"
        display={formatCount(kpis.unmatchedTransactions)}
        ariaLabel={ariaCountLabel(
          "Unmatched Transactions",
          kpis.unmatchedTransactions,
        )}
      />
      <SecondaryKpi
        label="Uncategorized Transactions"
        display={formatCount(kpis.uncategorizedTransactions)}
        ariaLabel={ariaCountLabel(
          "Uncategorized Transactions",
          kpis.uncategorizedTransactions,
        )}
      />
      <SecondaryKpi
        label="Discrepancy Amount"
        display={formatAmount(kpis.discrepancyAmount)}
        ariaLabel={ariaAmountLabel(
          "Discrepancy Amount",
          kpis.discrepancyAmount,
          kpis.currency,
        )}
        isNegative={kpis.discrepancyAmount < 0}
      />

      <SecondaryKpi
        label="Accounts Uploaded"
        display={`${kpis.accountsUploaded} / ${kpis.totalAccountsRequired}`}
        ariaLabel={`Accounts Uploaded: ${kpis.accountsUploaded} of ${kpis.totalAccountsRequired} required`}
        caption={
          kpis.accountsUploaded < kpis.totalAccountsRequired
            ? `${kpis.totalAccountsRequired - kpis.accountsUploaded} required pending`
            : "all required uploaded"
        }
      />
      <SecondaryKpi
        label="Inventory COGS"
        display={formatAmount(kpis.inventoryCOGS)}
        ariaLabel={ariaAmountLabel(
          "Inventory COGS",
          kpis.inventoryCOGS,
          kpis.currency,
        )}
      />
      <SecondaryKpi
        label="Working Capital"
        display={formatAmount(kpis.workingCapital)}
        ariaLabel={ariaAmountLabel(
          "Working Capital",
          kpis.workingCapital,
          kpis.currency,
        )}
        isNegative={kpis.workingCapital < 0}
      />
    </section>
  );
}
