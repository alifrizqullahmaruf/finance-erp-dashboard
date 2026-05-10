import type { PeriodClosing } from "@/types/report";

// Default selection priority (per plan §Period selection mechanism):
// 1. Requested period if valid
// 2. Latest "ready" period
// 3. Latest "in_progress" period
// 4. Most recent period overall
export function resolvePeriod(
  requested: string | undefined,
  closings: PeriodClosing[],
): string {
  if (requested && closings.some((p) => p.period === requested)) {
    return requested;
  }
  const sortedDesc = [...closings].sort((a, b) =>
    b.period.localeCompare(a.period),
  );
  const ready = sortedDesc.find((p) => p.status === "ready");
  if (ready) return ready.period;
  const inProgress = sortedDesc.find((p) => p.status === "in_progress");
  if (inProgress) return inProgress.period;
  return sortedDesc[0]?.period ?? "";
}
