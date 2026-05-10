// PRD §10.1: 22 CSV templates for upload parsing.
// Foundation slice exposes the catalog only; real parser engine arrives in slice 2.

export interface CSVTemplate {
  name: string;
  sourceType:
    | "bank"
    | "credit_card"
    | "wallet"
    | "marketplace"
    | "shipping"
    | "advertising"
    | "vendor"
    | "manual"
    | "generic";
  dateFormat: string;
  amountFormat: "signed" | "split_credit_debit" | "absolute_with_type";
  expectedColumns: string[];
  uniqueIdentifierFields: string[];
}

const TEMPLATES: CSVTemplate[] = [
  { name: "BBVA", sourceType: "bank", dateFormat: "DD/MM/YYYY", amountFormat: "split_credit_debit", expectedColumns: ["Fecha", "Concepto", "Cargo", "Abono", "Saldo"], uniqueIdentifierFields: ["Fecha", "Concepto", "Cargo", "Abono"] },
  { name: "Santander", sourceType: "bank", dateFormat: "YYYY-MM-DD", amountFormat: "split_credit_debit", expectedColumns: ["Date", "Description", "Debit", "Credit", "Balance"], uniqueIdentifierFields: ["Date", "Description", "Debit", "Credit"] },
  { name: "Invex", sourceType: "credit_card", dateFormat: "DD-MM-YYYY", amountFormat: "absolute_with_type", expectedColumns: ["Fecha", "Comercio", "Monto", "Tipo"], uniqueIdentifierFields: ["Fecha", "Comercio", "Monto"] },
  { name: "Mercado Pago", sourceType: "wallet", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["fecha", "descripcion", "monto", "tipo_movimiento"], uniqueIdentifierFields: ["fecha", "descripcion", "monto"] },
  { name: "PayPal", sourceType: "wallet", dateFormat: "MM/DD/YYYY", amountFormat: "signed", expectedColumns: ["Date", "Name", "Type", "Gross", "Fee", "Net"], uniqueIdentifierFields: ["Date", "Name", "Gross"] },
  { name: "Amazon", sourceType: "marketplace", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["date", "type", "order_id", "amount"], uniqueIdentifierFields: ["order_id"] },
  { name: "Mercado Libre", sourceType: "marketplace", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["fecha", "concepto", "id_operacion", "monto"], uniqueIdentifierFields: ["id_operacion"] },
  { name: "Shopify", sourceType: "marketplace", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["created_at", "name", "total", "fees"], uniqueIdentifierFields: ["name"] },
  { name: "Skydropx", sourceType: "shipping", dateFormat: "DD/MM/YYYY", amountFormat: "absolute_with_type", expectedColumns: ["Fecha", "Guia", "Costo"], uniqueIdentifierFields: ["Guia"] },
  { name: "Google Ads", sourceType: "advertising", dateFormat: "ISO", amountFormat: "absolute_with_type", expectedColumns: ["date", "campaign", "cost"], uniqueIdentifierFields: ["date", "campaign"] },
  { name: "Albo", sourceType: "wallet", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["date", "description", "amount"], uniqueIdentifierFields: ["date", "description", "amount"] },
  { name: "Cash Manual", sourceType: "manual", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["date", "description", "amount", "category"], uniqueIdentifierFields: ["date", "description", "amount"] },
  { name: "Stripe", sourceType: "wallet", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["created", "description", "amount", "fee", "net"], uniqueIdentifierFields: ["created", "description", "amount"] },
  { name: "Bank Generic", sourceType: "generic", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["date", "description", "amount"], uniqueIdentifierFields: ["date", "description", "amount"] },
  { name: "Credit Card Generic", sourceType: "generic", dateFormat: "ISO", amountFormat: "absolute_with_type", expectedColumns: ["date", "merchant", "amount", "type"], uniqueIdentifierFields: ["date", "merchant", "amount"] },
  { name: "Marketplace Generic", sourceType: "generic", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["date", "concept", "id", "amount"], uniqueIdentifierFields: ["id"] },
  { name: "Wallet Generic", sourceType: "generic", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["date", "description", "amount"], uniqueIdentifierFields: ["date", "description", "amount"] },
  { name: "Shipping Provider", sourceType: "shipping", dateFormat: "ISO", amountFormat: "absolute_with_type", expectedColumns: ["date", "tracking", "cost"], uniqueIdentifierFields: ["tracking"] },
  { name: "Advertising Platform", sourceType: "advertising", dateFormat: "ISO", amountFormat: "absolute_with_type", expectedColumns: ["date", "campaign", "spend"], uniqueIdentifierFields: ["date", "campaign"] },
  { name: "Vendor Payment", sourceType: "vendor", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["date", "vendor", "invoice", "amount"], uniqueIdentifierFields: ["invoice"] },
  { name: "Refund Statement", sourceType: "generic", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["date", "order_id", "refund_amount"], uniqueIdentifierFields: ["order_id"] },
  { name: "Custom CSV", sourceType: "generic", dateFormat: "ISO", amountFormat: "signed", expectedColumns: ["date", "description", "amount"], uniqueIdentifierFields: ["date", "description", "amount"] },
];

export function getDummyCSVTemplates(): CSVTemplate[] {
  return TEMPLATES;
}
