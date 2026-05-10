import type { Transaction } from "@/types/transaction";
import type {
  AICategorizationResult,
  AIProvider,
  CSVSample,
  CSVTemplateDetectionResult,
  MonthlyReportSummary,
} from "./ai-provider";

// Deterministic fake AI: pattern-matches on description keywords. Slice 4
// will swap this for real providers without touching call-sites.
const KEYWORD_MAP: Array<{ keyword: string; category: string }> = [
  { keyword: "GOOGLE ADS", category: "Advertising — Google Ads" },
  { keyword: "META", category: "Marketing Expense" },
  { keyword: "AWS", category: "Software & SaaS" },
  { keyword: "VERCEL", category: "Software & SaaS" },
  { keyword: "STRIPE FEE", category: "Payment Gateway Fees" },
  { keyword: "PAYPAL FEE", category: "Payment Gateway Fees" },
  { keyword: "AMAZON FEE", category: "Marketplace Fees" },
  { keyword: "COMISION", category: "Bank Fees" },
  { keyword: "SKYDROPX", category: "Shipping Expense" },
  { keyword: "DHL", category: "Shipping Expense" },
  { keyword: "FEDEX", category: "Shipping Expense" },
  { keyword: "VENTA ML", category: "Sales — Marketplace" },
  { keyword: "AMAZON SALE", category: "Sales — Marketplace" },
  { keyword: "SHOPIFY", category: "Sales — Direct (Shopify)" },
  { keyword: "PO-", category: "Inventory Purchases" },
  { keyword: "RENTA OFICINA", category: "Office Rent" },
  { keyword: "CFE", category: "Utilities" },
  { keyword: "TELMEX", category: "Utilities" },
  { keyword: "NOMINA", category: "Payroll" },
  { keyword: "SAT", category: "Tax" },
  { keyword: "UBER", category: "Travel" },
  { keyword: "RESTAURANTE", category: "Meals & Entertainment" },
];

export class MockAIProvider implements AIProvider {
  readonly id = "mock" as const;

  async categorizeTransaction(
    transaction: Transaction,
  ): Promise<AICategorizationResult> {
    const desc = transaction.description.toUpperCase();
    const hit = KEYWORD_MAP.find((k) => desc.includes(k.keyword));
    if (hit) {
      return {
        category: hit.category,
        confidence: 0.92,
        reason: `Description contains "${hit.keyword}", which usually maps to ${hit.category}.`,
      };
    }
    return {
      category: "Miscellaneous Expense",
      confidence: 0.62,
      reason: "No keyword match; falling back to miscellaneous.",
    };
  }

  async detectCSVTemplate(
    sample: CSVSample,
  ): Promise<CSVTemplateDetectionResult> {
    const headers = sample.headers.map((h) => h.toLowerCase());
    const detected = sample.templateName ?? "Custom CSV";
    return {
      templateName: detected,
      confidence: sample.templateName ? 0.95 : 0.55,
      detectedColumns: {
        date: headers.find((h) => h.includes("date") || h.includes("fecha")),
        description: headers.find(
          (h) => h.includes("desc") || h.includes("concept"),
        ),
        amount: headers.find(
          (h) => h.includes("amount") || h.includes("monto"),
        ),
        balance: headers.find((h) => h.includes("balance") || h.includes("saldo")),
      },
      warnings: sample.templateName ? [] : ["Falling back to generic detection."],
    };
  }

  async generateMonthlyInsight(
    report: MonthlyReportSummary,
  ): Promise<string> {
    const margin = report.totalRevenue
      ? ((report.netProfit / report.totalRevenue) * 100).toFixed(1)
      : "0.0";
    return [
      `Revenue ${report.totalRevenue.toFixed(0)} vs expense ${report.totalExpense.toFixed(0)} → margin ${margin}%.`,
      `Top driver: ${report.topExpenseCategories[0]?.category ?? "n/a"}.`,
      "Consider reviewing recurring software subscriptions for unused seats.",
    ].join(" ");
  }
}

export const mockAIProvider = new MockAIProvider();
