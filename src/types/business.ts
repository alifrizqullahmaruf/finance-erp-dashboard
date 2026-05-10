import type { BusinessId, UserId } from "./_brand";

export interface Business {
  id: BusinessId;
  name: string;
  baseCurrency: string;
  fiscalYearStartMonth: number; // 1-12
  ownerId: UserId;
}
