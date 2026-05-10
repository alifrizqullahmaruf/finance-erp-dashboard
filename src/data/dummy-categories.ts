import { categoryId } from "@/types/_brand";
import type { Category, CategoryType } from "@/types/transaction";

// 30 categories grouped: 6 income, 18 expense, 3 asset, 2 liability, 1 equity.
const SEED: Array<{ name: string; type: CategoryType; report: string }> = [
  // Income (6)
  { name: "Sales — Marketplace", type: "income", report: "P&L:Revenue:Marketplace" },
  { name: "Sales — Direct (Shopify)", type: "income", report: "P&L:Revenue:Direct" },
  { name: "Sales — Cash", type: "income", report: "P&L:Revenue:Cash" },
  { name: "MSI Receivables", type: "income", report: "P&L:Revenue:MSI" },
  { name: "Refunds Received", type: "income", report: "P&L:Revenue:Refunds" },
  { name: "Other Income", type: "income", report: "P&L:Revenue:Other" },
  // Expense (18)
  { name: "Inventory Purchases", type: "expense", report: "P&L:COGS:Inventory" },
  { name: "Marketplace Fees", type: "expense", report: "P&L:COGS:Fees" },
  { name: "Payment Gateway Fees", type: "expense", report: "P&L:COGS:Fees" },
  { name: "Shipping Expense", type: "expense", report: "P&L:COGS:Shipping" },
  { name: "Marketing Expense", type: "expense", report: "P&L:Operating:Marketing" },
  { name: "Advertising — Google Ads", type: "expense", report: "P&L:Operating:Marketing" },
  { name: "Software & SaaS", type: "expense", report: "P&L:Operating:Software" },
  { name: "Office Rent", type: "expense", report: "P&L:Operating:Rent" },
  { name: "Utilities", type: "expense", report: "P&L:Operating:Utilities" },
  { name: "Payroll", type: "expense", report: "P&L:Operating:Payroll" },
  { name: "Contractors", type: "expense", report: "P&L:Operating:Payroll" },
  { name: "Professional Fees", type: "expense", report: "P&L:Operating:Professional" },
  { name: "Bank Fees", type: "expense", report: "P&L:Operating:Bank" },
  { name: "Travel", type: "expense", report: "P&L:Operating:Travel" },
  { name: "Meals & Entertainment", type: "expense", report: "P&L:Operating:Meals" },
  { name: "Tax", type: "expense", report: "P&L:Operating:Tax" },
  { name: "Refund Issued", type: "expense", report: "P&L:Operating:Refunds" },
  { name: "Miscellaneous Expense", type: "expense", report: "P&L:Operating:Misc" },
  // Asset (3)
  { name: "Cash on Hand", type: "asset", report: "BS:Asset:Cash" },
  { name: "Inventory", type: "asset", report: "BS:Asset:Inventory" },
  { name: "Receivables", type: "asset", report: "BS:Asset:Receivables" },
  // Liability (2)
  { name: "Accounts Payable", type: "liability", report: "BS:Liability:Payable" },
  { name: "Brother Account Payable", type: "liability", report: "BS:Liability:Related" },
  // Equity (1)
  { name: "Owner Equity", type: "equity", report: "BS:Equity:Owner" },
];

export function getDummyCategories(): Category[] {
  return SEED.map((c, i) => ({
    id: categoryId(`cat_${String(i + 1).padStart(5, "0")}`),
    name: c.name,
    type: c.type,
    reportMapping: c.report,
    isActive: true,
  }));
}
