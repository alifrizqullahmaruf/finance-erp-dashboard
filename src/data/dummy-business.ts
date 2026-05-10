import { businessId, userId } from "@/types/_brand";
import type { Business } from "@/types/business";

export function getDummyBusiness(): Business {
  return {
    id: businessId("biz_00001"),
    name: "Northstar Trading Co.",
    baseCurrency: "MXN",
    fiscalYearStartMonth: 1,
    ownerId: userId("user_00001"),
  };
}
