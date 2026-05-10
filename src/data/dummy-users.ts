import { userId } from "@/types/_brand";
import type { User } from "@/types/user";

export function getDummyUsers(): User[] {
  return [
    {
      id: userId("user_00001"),
      name: "Ana Reyes",
      email: "ana@northstar-trading.example",
      role: "owner",
    },
    {
      id: userId("user_00002"),
      name: "Diego Marín",
      email: "diego@northstar-trading.example",
      role: "admin",
    },
    {
      id: userId("user_00003"),
      name: "Hilda Quintero",
      email: "hilda@external-cpa.example",
      role: "viewer",
    },
  ];
}
