import { accountId } from "@/types/_brand";
import type { Account, AccountType } from "@/types/account";

// 25 accounts per PRD §9.1 — names match exactly so the upload checklist
// renders without ambiguity.
const ACCOUNTS: Array<{
  name: string;
  type: AccountType;
  currency: string;
  required: boolean;
}> = [
  { name: "BBVA Bank", type: "bank", currency: "MXN", required: true },
  { name: "Santander Bank", type: "bank", currency: "MXN", required: true },
  { name: "Invex Credit Card", type: "credit_card", currency: "MXN", required: true },
  { name: "Mercado Pago", type: "wallet", currency: "MXN", required: true },
  { name: "PayPal", type: "wallet", currency: "USD", required: true },
  { name: "Amazon", type: "marketplace", currency: "MXN", required: true },
  { name: "Mercado Libre", type: "marketplace", currency: "MXN", required: true },
  { name: "Shopify", type: "marketplace", currency: "USD", required: true },
  { name: "Skydropx", type: "expense", currency: "MXN", required: false },
  { name: "Google Ads", type: "expense", currency: "USD", required: false },
  { name: "Albo", type: "wallet", currency: "MXN", required: false },
  { name: "Cash Account", type: "cash", currency: "MXN", required: true },
  { name: "Petty Cash", type: "cash", currency: "MXN", required: false },
  { name: "Owner Account", type: "bank", currency: "MXN", required: false },
  { name: "Brother Account", type: "receivable", currency: "MXN", required: false },
  { name: "MSI Receivables", type: "receivable", currency: "MXN", required: true },
  { name: "Marketplace Fees", type: "expense", currency: "MXN", required: false },
  { name: "Inventory Purchases", type: "expense", currency: "MXN", required: true },
  { name: "Sales Account", type: "other", currency: "MXN", required: false },
  { name: "Refund Account", type: "other", currency: "MXN", required: false },
  { name: "Shipping Account", type: "expense", currency: "MXN", required: false },
  { name: "Tax Account", type: "expense", currency: "MXN", required: true },
  { name: "Payroll Account", type: "expense", currency: "MXN", required: false },
  { name: "Vendor Payment Account", type: "expense", currency: "MXN", required: false },
  { name: "Miscellaneous Account", type: "other", currency: "MXN", required: false },
];

export function getDummyAccounts(): Account[] {
  return ACCOUNTS.map((a, i) => {
    const opening = 50_000 + i * 11_000;
    const drift = (i % 5) * 7500 - 15_000;
    return {
      id: accountId(`acc_${String(i + 1).padStart(5, "0")}`),
      name: a.name,
      type: a.type,
      currency: a.currency,
      openingBalance: opening,
      currentBalance: opening + drift,
      isRequiredForClosing: a.required,
      isActive: true,
    };
  });
}

export const ACCOUNT_NAMES = ACCOUNTS.map((a) => a.name);
