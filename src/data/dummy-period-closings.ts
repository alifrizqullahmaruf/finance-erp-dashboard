import { periodClosingId, userId } from "@/types/_brand";
import type {
  PeriodClosing,
  PeriodClosingStatus,
} from "@/types/report";
import type { Transaction } from "@/types/transaction";
import { mockSha256, monthsSpan, seededRng } from "./_seed";

// Derive monthly closings from transaction set; the latest month stays 'open'
// for a realistic dashboard state.
export function getDummyPeriodClosings(
  transactions: Transaction[],
  seed = 42,
): PeriodClosing[] {
  const rng = seededRng(seed);
  const months = monthsSpan();
  const out: PeriodClosing[] = [];

  for (let i = 0; i < months.length; i++) {
    const period = months[i];
    const monthTxs = transactions.filter((t) => t.date.startsWith(period));
    const totalRevenue = monthTxs
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + Math.abs(t.amount), 0);
    const totalExpense = monthTxs
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + Math.abs(t.amount), 0);
    const netProfit = totalRevenue - totalExpense;
    const isLatest = i === months.length - 1;
    const isPriorRecent = i === months.length - 2;
    const status: PeriodClosingStatus = isLatest
      ? "in_progress"
      : isPriorRecent
        ? "ready"
        : "closed";

    const discrepancy =
      status === "closed" ? 0 : Math.round((rng() * 850 - 200) * 100) / 100;

    out.push({
      id: periodClosingId(`per_${String(i + 1).padStart(5, "0")}`),
      period,
      status,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalExpense: Math.round(totalExpense * 100) / 100,
      netProfit: Math.round(netProfit * 100) / 100,
      discrepancyAmount: discrepancy,
      closingHash: status === "closed" ? mockSha256(rng) : undefined,
      closedAt: status === "closed" ? `${period}-30T20:00:00.000Z` : undefined,
      closedBy: status === "closed" ? userId("user_00001") : undefined,
    });
  }
  return out;
}
