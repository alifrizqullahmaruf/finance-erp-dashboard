import {
  categoryId as toCategoryId,
  csvUploadId,
  transactionId,
} from "@/types/_brand";
import type {
  Category,
  ReconciliationStatus,
  Transaction,
  TransactionStatus,
  TransactionType,
} from "@/types/transaction";
import type { Account } from "@/types/account";
import {
  chance,
  dateInMonth,
  floatBetween,
  intBetween,
  monthsSpan,
  pick,
  seededRng,
  type Rng,
} from "./_seed";
import { getDummyAccounts } from "./dummy-accounts";
import { getDummyCategories } from "./dummy-categories";

interface MerchantPool {
  description: string;
  merchant?: string;
  amountRange: [number, number];
  type: TransactionType;
  catIndex: number; // 1-based to match cat_NNNNN
  preferredAccountIndex?: number; // 1-based
}

// Curated pool — descriptions are realistic enough that the categorization
// engine in slice 4 has signal to work with, but small enough to keep the
// file readable.
const POOL: MerchantPool[] = [
  // Income — Marketplace / direct sales
  { description: "VENTA ML #ML-{ID}", merchant: "Mercado Libre", amountRange: [350, 4800], type: "income", catIndex: 1, preferredAccountIndex: 7 },
  { description: "AMAZON SALE ORDER #{ID}", merchant: "Amazon", amountRange: [600, 6500], type: "income", catIndex: 1, preferredAccountIndex: 6 },
  { description: "SHOPIFY ORDER #{ID}", merchant: "Shopify", amountRange: [800, 9200], type: "income", catIndex: 2, preferredAccountIndex: 8 },
  { description: "MSI SETTLEMENT BBVA", merchant: "BBVA", amountRange: [1200, 8000], type: "income", catIndex: 4, preferredAccountIndex: 16 },
  { description: "REFUND RECEIVED FROM VENDOR", amountRange: [50, 400], type: "income", catIndex: 5 },
  { description: "VENTA DIRECTA CASH", amountRange: [200, 3500], type: "income", catIndex: 3, preferredAccountIndex: 12 },
  // Expense — fees
  { description: "AMAZON FEE COMMISSION", merchant: "Amazon", amountRange: [40, 600], type: "expense", catIndex: 8 },
  { description: "COMISION ML VENTA", merchant: "Mercado Libre", amountRange: [25, 480], type: "expense", catIndex: 8 },
  { description: "STRIPE FEE PROCESSING", merchant: "Stripe", amountRange: [12, 320], type: "expense", catIndex: 9 },
  { description: "PAYPAL FEE TRANSACTION", merchant: "PayPal", amountRange: [10, 220], type: "expense", catIndex: 9, preferredAccountIndex: 5 },
  { description: "COMISION MP INCOMING", merchant: "Mercado Pago", amountRange: [8, 180], type: "expense", catIndex: 9, preferredAccountIndex: 4 },
  // Expense — shipping
  { description: "SKYDROPX GUIA #{ID}", merchant: "Skydropx", amountRange: [45, 320], type: "expense", catIndex: 10, preferredAccountIndex: 9 },
  { description: "DHL SHIPPING LABEL", merchant: "DHL", amountRange: [180, 950], type: "expense", catIndex: 10 },
  { description: "FEDEX EXPRESS", merchant: "FedEx", amountRange: [220, 1100], type: "expense", catIndex: 10 },
  { description: "ESTAFETA NACIONAL", merchant: "Estafeta", amountRange: [55, 380], type: "expense", catIndex: 10 },
  // Expense — marketing/ads
  { description: "GOOGLE ADS CAMPAIGN {ID}", merchant: "Google", amountRange: [400, 4500], type: "expense", catIndex: 12, preferredAccountIndex: 10 },
  { description: "META ADS BOOST", merchant: "Meta", amountRange: [200, 3200], type: "expense", catIndex: 11 },
  { description: "FACEBOOK ADS WEEKLY", merchant: "Meta", amountRange: [150, 2400], type: "expense", catIndex: 11 },
  // Expense — software
  { description: "AWS USAGE MONTHLY", merchant: "AWS", amountRange: [80, 720], type: "expense", catIndex: 13 },
  { description: "VERCEL PRO PLAN", merchant: "Vercel", amountRange: [400, 420], type: "expense", catIndex: 13 },
  { description: "ADOBE CC SUBSCRIPTION", merchant: "Adobe", amountRange: [620, 680], type: "expense", catIndex: 13 },
  { description: "GOOGLE WORKSPACE BUSINESS", merchant: "Google", amountRange: [150, 480], type: "expense", catIndex: 13 },
  // Expense — operations
  { description: "RENTA OFICINA MENSUAL", amountRange: [12000, 12000], type: "expense", catIndex: 14 },
  { description: "CFE BIMESTRAL", merchant: "CFE", amountRange: [1800, 4200], type: "expense", catIndex: 15 },
  { description: "TELMEX INTERNET", merchant: "Telmex", amountRange: [800, 1500], type: "expense", catIndex: 15 },
  { description: "NOMINA QUINCENA", amountRange: [18000, 32000], type: "expense", catIndex: 16, preferredAccountIndex: 23 },
  { description: "FREELANCE PAGO {ID}", amountRange: [3500, 14000], type: "expense", catIndex: 17 },
  { description: "CONTADOR HONORARIOS", amountRange: [4500, 4500], type: "expense", catIndex: 18 },
  { description: "COMISION MANEJO BBVA", merchant: "BBVA", amountRange: [120, 380], type: "expense", catIndex: 20, preferredAccountIndex: 1 },
  { description: "COMISION SPEI", amountRange: [11, 22], type: "expense", catIndex: 20 },
  // Expense — travel/meals
  { description: "UBER VIAJE NEGOCIO", merchant: "Uber", amountRange: [85, 480], type: "expense", catIndex: 21 },
  { description: "AEROMEXICO BOLETO", merchant: "Aeromexico", amountRange: [2400, 8500], type: "expense", catIndex: 21 },
  { description: "HOTEL CITY EXPRESS", amountRange: [1400, 3200], type: "expense", catIndex: 21 },
  { description: "RESTAURANTE COMIDA CLIENTE", amountRange: [380, 1850], type: "expense", catIndex: 22 },
  // Expense — tax & inventory
  { description: "SAT PAGO ISR", merchant: "SAT", amountRange: [4200, 18000], type: "expense", catIndex: 22, preferredAccountIndex: 22 },
  { description: "PO-{ID} INVENTORY ACME", merchant: "Acme Supplies", amountRange: [8000, 45000], type: "expense", catIndex: 7, preferredAccountIndex: 18 },
  { description: "INVENTORY VENDOR PAY", amountRange: [2500, 22000], type: "expense", catIndex: 7 },
  { description: "REEMBOLSO CLIENTE", amountRange: [120, 1800], type: "expense", catIndex: 23 },
  { description: "VARIOS GASTOS MENORES", amountRange: [40, 220], type: "expense", catIndex: 24 },
  // Transfers (will be paired by transfer-matcher slice; here we just emit them)
  { description: "TRANSFER TO BBVA", amountRange: [2000, 60000], type: "transfer", catIndex: 25 },
  { description: "TRANSFER FROM PAYPAL", amountRange: [500, 30000], type: "transfer", catIndex: 25 },
  { description: "TRANSFER TO BROTHER", amountRange: [1000, 25000], type: "transfer", catIndex: 29 },
  { description: "RETIRO OWNER", amountRange: [3000, 40000], type: "transfer", catIndex: 30 },
];

// Some descriptions intentionally do NOT match any rule — they end up in the
// review queue (target ~100 items per PRD §12).
const AMBIGUOUS_POOL: MerchantPool[] = [
  { description: "PAGO DESCONOCIDO {ID}", amountRange: [50, 800], type: "expense", catIndex: 24 },
  { description: "DEPOSITO {ID}", amountRange: [200, 5000], type: "income", catIndex: 6 },
  { description: "CARGO MISCELANEO", amountRange: [25, 440], type: "expense", catIndex: 24 },
  { description: "TRANSFERENCIA SIN CONCEPTO", amountRange: [100, 3500], type: "expense", catIndex: 24 },
];

function pickAccount(rng: Rng, accounts: Account[], preferred?: number): Account {
  if (preferred && chance(rng, 0.7)) return accounts[preferred - 1];
  return pick(rng, accounts);
}

function rangeAmount(rng: Rng, [lo, hi]: [number, number]): number {
  return Math.round(floatBetween(rng, lo, hi) * 100) / 100;
}

function matIdToken(rng: Rng): string {
  return Math.floor(rng() * 9_000_000 + 1_000_000).toString();
}

const TX_STATUSES: TransactionStatus[] = ["posted", "posted", "posted", "draft"];
const RECONCILE: ReconciliationStatus[] = [
  "matched",
  "matched",
  "matched",
  "unreconciled",
  "discrepancy",
];

// 10,000 transactions spread across 12 months. ~100 of them have
// aiConfidence < 0.85 to seed the review queue (PRD §12).
export function getDummyTransactions(
  seed = 42,
  count = 10_000,
): Transaction[] {
  const rng = seededRng(seed);
  const accounts = getDummyAccounts();
  const categories: Category[] = getDummyCategories();
  const months = monthsSpan();
  const totalMonths = months.length;
  const txs: Transaction[] = [];

  // Reserve ~100 ambiguous slots distributed roughly evenly.
  const ambiguousSlots = new Set<number>();
  const ambiguousTarget = Math.min(100, count);
  while (ambiguousSlots.size < ambiguousTarget) {
    ambiguousSlots.add(intBetween(rng, 0, count - 1));
  }

  for (let i = 0; i < count; i++) {
    const period = months[i % totalMonths];
    const date = dateInMonth(rng, period);
    const ambiguous = ambiguousSlots.has(i);
    const tpl = ambiguous ? pick(rng, AMBIGUOUS_POOL) : pick(rng, POOL);
    const account = pickAccount(rng, accounts, tpl.preferredAccountIndex);

    const sign = tpl.type === "expense" ? -1 : tpl.type === "transfer" ? (chance(rng, 0.5) ? 1 : -1) : 1;
    const amount = sign * rangeAmount(rng, tpl.amountRange);
    const description = tpl.description.replace("{ID}", matIdToken(rng));

    const aiConfidence = ambiguous
      ? floatBetween(rng, 0.42, 0.84)
      : floatBetween(rng, 0.86, 0.99);
    const cat = categories[tpl.catIndex - 1] ?? categories[categories.length - 1];

    txs.push({
      id: transactionId(`txn_${String(i + 1).padStart(6, "0")}`),
      date,
      accountId: account.id,
      description,
      merchant: tpl.merchant,
      amount,
      currency: account.currency,
      type: tpl.type,
      categoryId: ambiguous ? undefined : toCategoryId(cat.id),
      aiSuggestedCategoryId: toCategoryId(cat.id),
      aiConfidence: Math.round(aiConfidence * 100) / 100,
      reconciliationStatus: pick(rng, RECONCILE),
      sourceUploadId: csvUploadId(
        `upl_${String(intBetween(rng, 1, 50)).padStart(5, "0")}`,
      ),
      status: ambiguous ? "review" : pick(rng, TX_STATUSES),
      createdAt: `${date}T10:00:00.000Z`,
      updatedAt: `${date}T10:00:00.000Z`,
    });
  }
  return txs;
}

// Convenience: review queue subset (aiConfidence < 0.85) per PRD §9.2.
export function getReviewQueueTransactions(seed = 42): Transaction[] {
  return getDummyTransactions(seed).filter(
    (t) => (t.aiConfidence ?? 1) < 0.85,
  );
}
