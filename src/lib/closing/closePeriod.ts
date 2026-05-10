import type { UserId } from "@/types/_brand";

export class ClosingHashError extends Error {
  constructor(cause: unknown) {
    super(
      "Failed to compute closing hash. Ensure secure context (https or localhost).",
    );
    this.name = "ClosingHashError";
    this.cause = cause;
  }
}

export interface ClosePeriodInput {
  period: string; // YYYY-MM
  totals: {
    revenue: number;
    expense: number;
    netProfit: number;
  };
  closedBy: UserId;
}

export interface ClosePeriodResult {
  hash: string;
  closedAt: string;
}

// Pipe-delimited concat avoids ambiguity from numeric concat
// (otherwise (12, 34) and (1, 234) collide). toFixed(2) normalizes
// float representation across browsers/locales.
function buildHashInput(input: ClosePeriodInput, closedAt: string): string {
  return [
    input.period.trim(),
    input.totals.revenue.toFixed(2),
    input.totals.expense.toFixed(2),
    input.totals.netProfit.toFixed(2),
    closedAt,
  ].join("|");
}

function bufferToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function closePeriod(
  input: ClosePeriodInput,
): Promise<ClosePeriodResult> {
  const closedAt = new Date().toISOString();
  const hashInput = buildHashInput(input, closedAt);

  try {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(hashInput),
    );
    return { hash: bufferToHex(buf), closedAt };
  } catch (cause) {
    throw new ClosingHashError(cause);
  }
}
