// AI provider interface — Foundation slice ships only the contract + mock.
// Future providers (OpenAI, Gemini, Groq, Claude) will live alongside as
// drop-in implementations. Slice 4 (Categorization Engine) wires this in.

import type { Transaction } from "@/types/transaction";

export interface AICategorizationResult {
  category: string;
  confidence: number; // 0..1
  reason: string;
}

export interface CSVSample {
  templateName?: string;
  headers: string[];
  sampleRows: string[][];
}

export interface CSVTemplateDetectionResult {
  templateName: string;
  confidence: number;
  detectedColumns: {
    date?: string;
    description?: string;
    amount?: string;
    balance?: string;
  };
  warnings: string[];
}

export interface MonthlyReportSummary {
  period: string;
  totalRevenue: number;
  totalExpense: number;
  netProfit: number;
  topExpenseCategories: Array<{ category: string; amount: number }>;
}

export interface AIProvider {
  readonly id:
    | "mock"
    | "openai"
    | "gemini"
    | "groq"
    | "claude";
  categorizeTransaction(
    transaction: Transaction,
  ): Promise<AICategorizationResult>;
  detectCSVTemplate(sample: CSVSample): Promise<CSVTemplateDetectionResult>;
  generateMonthlyInsight(report: MonthlyReportSummary): Promise<string>;
}
