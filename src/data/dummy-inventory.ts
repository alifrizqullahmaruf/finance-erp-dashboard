import { inventoryClosingId } from "@/types/_brand";
import type { InventoryClosing } from "@/types/inventory";
import { monthsSpan, seededRng } from "./_seed";

// 12 monthly inventory closings with COGS = opening + purchases - closing.
export function getDummyInventoryClosings(seed = 42): InventoryClosing[] {
  const rng = seededRng(seed);
  const months = monthsSpan();
  const out: InventoryClosing[] = [];
  let openingInventory = 320_000;

  for (let i = 0; i < months.length; i++) {
    const period = months[i];
    const purchases = Math.round(140_000 + rng() * 110_000);
    const closingInventory = Math.round(
      openingInventory + purchases - (180_000 + rng() * 90_000),
    );
    const cogs = openingInventory + purchases - closingInventory;
    // Imply revenue from typical 1.85x markup over COGS for margin calc.
    const impliedRevenue = Math.round(cogs * (1.65 + rng() * 0.4));
    const grossMargin = (impliedRevenue - cogs) / impliedRevenue;
    const historicalMarginAverage = 0.42;
    const drift = Math.abs(grossMargin - historicalMarginAverage);
    const validationStatus =
      drift > 0.12 ? "warning" : drift > 0.18 ? "critical" : "normal";

    out.push({
      id: inventoryClosingId(
        `inv_${String(i + 1).padStart(5, "0")}`,
      ),
      period,
      openingInventory,
      purchases,
      closingInventory,
      cogs,
      grossMargin: Math.round(grossMargin * 1000) / 1000,
      historicalMarginAverage,
      validationStatus,
      closedAt: i < months.length - 1 ? `${period}-28T18:00:00.000Z` : undefined,
    });
    openingInventory = closingInventory;
  }
  return out;
}
