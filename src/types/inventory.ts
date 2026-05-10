import type { InventoryClosingId } from "./_brand";

export type InventoryValidationStatus = "normal" | "warning" | "critical";

export interface InventoryClosing {
  id: InventoryClosingId;
  period: string; // YYYY-MM
  openingInventory: number;
  purchases: number;
  closingInventory: number;
  cogs: number; // = openingInventory + purchases - closingInventory
  grossMargin: number; // 0..1
  historicalMarginAverage: number; // 0..1
  validationStatus: InventoryValidationStatus;
  closedAt?: string;
}
