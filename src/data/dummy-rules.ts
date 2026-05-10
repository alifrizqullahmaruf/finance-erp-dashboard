import { categorizationRuleId, categoryId } from "@/types/_brand";
import type {
  CategorizationRule,
  RuleCondition,
} from "@/types/transaction";

// 40 rules covering common patterns. Categories referenced by index match
// dummy-categories.ts ordering. Plan §11.7 condition enum honored.
const SEED: Array<{
  name: string;
  condition: RuleCondition;
  value: string;
  catIndex: number; // 1-based to match cat_00001 ID
  priority: number;
}> = [
  { name: "Google Ads → Marketing", condition: "description_contains", value: "GOOGLE ADS", catIndex: 12, priority: 10 },
  { name: "Meta Ads → Marketing", condition: "description_contains", value: "META", catIndex: 11, priority: 10 },
  { name: "Facebook Ads → Marketing", condition: "description_contains", value: "FACEBOOK", catIndex: 11, priority: 10 },
  { name: "AWS → Software", condition: "description_contains", value: "AWS", catIndex: 13, priority: 10 },
  { name: "Vercel → Software", condition: "description_contains", value: "VERCEL", catIndex: 13, priority: 10 },
  { name: "Adobe → Software", condition: "description_contains", value: "ADOBE", catIndex: 13, priority: 10 },
  { name: "Google Workspace → Software", condition: "description_contains", value: "WORKSPACE", catIndex: 13, priority: 10 },
  { name: "Stripe Fee → Payment Gateway", condition: "description_contains", value: "STRIPE FEE", catIndex: 9, priority: 9 },
  { name: "PayPal Fee → Payment Gateway", condition: "description_contains", value: "PAYPAL FEE", catIndex: 9, priority: 9 },
  { name: "Mercado Pago Comisión", condition: "description_contains", value: "COMISION", catIndex: 9, priority: 9 },
  { name: "Amazon Fee → Marketplace Fees", condition: "description_contains", value: "AMAZON FEE", catIndex: 8, priority: 9 },
  { name: "Mercado Libre Comisión", condition: "description_contains", value: "COMISION ML", catIndex: 8, priority: 9 },
  { name: "Skydropx → Shipping", condition: "description_contains", value: "SKYDROPX", catIndex: 10, priority: 9 },
  { name: "DHL → Shipping", condition: "description_contains", value: "DHL", catIndex: 10, priority: 9 },
  { name: "FedEx → Shipping", condition: "description_contains", value: "FEDEX", catIndex: 10, priority: 9 },
  { name: "Estafeta → Shipping", condition: "description_contains", value: "ESTAFETA", catIndex: 10, priority: 9 },
  { name: "Mercado Libre Sale", condition: "description_contains", value: "VENTA ML", catIndex: 1, priority: 8 },
  { name: "Amazon Sale", condition: "description_contains", value: "AMAZON SALE", catIndex: 1, priority: 8 },
  { name: "Shopify Order", condition: "description_contains", value: "SHOPIFY", catIndex: 2, priority: 8 },
  { name: "MSI Settlement", condition: "description_contains", value: "MSI", catIndex: 4, priority: 8 },
  { name: "Inventory PO", condition: "description_contains", value: "PO-", catIndex: 7, priority: 7 },
  { name: "Vendor Inventory", condition: "merchant_equals", value: "Acme Supplies", catIndex: 7, priority: 7 },
  { name: "Bank Fee — Maintenance", condition: "description_contains", value: "COMISION MANEJO", catIndex: 20, priority: 7 },
  { name: "Bank Fee — Transfer", condition: "description_contains", value: "COMISION SPEI", catIndex: 20, priority: 7 },
  { name: "Office Rent", condition: "description_contains", value: "RENTA OFICINA", catIndex: 14, priority: 7 },
  { name: "CFE Utilities", condition: "description_contains", value: "CFE", catIndex: 15, priority: 7 },
  { name: "Telmex Internet", condition: "description_contains", value: "TELMEX", catIndex: 15, priority: 7 },
  { name: "Payroll Disbursement", condition: "description_contains", value: "NOMINA", catIndex: 16, priority: 7 },
  { name: "Contractor Payment", condition: "description_contains", value: "FREELANCE", catIndex: 17, priority: 6 },
  { name: "CPA Fee", condition: "description_contains", value: "CONTADOR", catIndex: 18, priority: 6 },
  { name: "SAT Tax Payment", condition: "description_contains", value: "SAT", catIndex: 22, priority: 8 },
  { name: "Uber Travel", condition: "description_contains", value: "UBER", catIndex: 21, priority: 5 },
  { name: "Airline Travel", condition: "description_contains", value: "AEROMEXICO", catIndex: 21, priority: 5 },
  { name: "Hotel Stay", condition: "description_contains", value: "HOTEL", catIndex: 21, priority: 5 },
  { name: "Restaurant Meal", condition: "description_contains", value: "RESTAURANTE", catIndex: 22, priority: 4 },
  { name: "Refund to Customer", condition: "description_contains", value: "REEMBOLSO", catIndex: 23, priority: 6 },
  { name: "Refund Received", condition: "description_contains", value: "REFUND", catIndex: 5, priority: 6 },
  { name: "Owner Withdrawal", condition: "description_contains", value: "RETIRO OWNER", catIndex: 30, priority: 5 },
  { name: "Brother Lend", condition: "description_contains", value: "HERMANO", catIndex: 29, priority: 5 },
  { name: "Generic Misc", condition: "description_contains", value: "VARIOS", catIndex: 24, priority: 1 },
];

export function getDummyRules(): CategorizationRule[] {
  return SEED.map((r, i) => ({
    id: categorizationRuleId(`rule_${String(i + 1).padStart(5, "0")}`),
    name: r.name,
    condition: r.condition,
    value: r.value,
    categoryId: categoryId(`cat_${String(r.catIndex).padStart(5, "0")}`),
    priority: r.priority,
    isActive: true,
    createdFromCorrection: false,
  }));
}
