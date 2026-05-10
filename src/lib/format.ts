// Money: positives stay ink, negatives wrapped in parentheses (accounting
// convention). Currency is shown elsewhere — visual values stay clean.
export function formatAmount(value: number, fractionDigits = 0): string {
  const abs = Math.abs(value).toLocaleString("en-US", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  });
  return value < 0 ? `(${abs})` : abs;
}

export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

export function formatPercent(value: number, fractionDigits = 0): string {
  // value 0..1 → "85%". For score 0..100 use formatScore.
  return `${(value * 100).toFixed(fractionDigits)}%`;
}

export function formatScore(score: number): string {
  return Math.round(score).toString();
}

// Screen reader: announce label + value + currency + valence in one pass.
export function ariaAmountLabel(
  label: string,
  value: number,
  currency: string,
): string {
  const valence = value < 0 ? "negative" : "positive";
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Math.abs(value));
  return `${label}: ${formatted}, ${valence}`;
}

export function ariaPercentLabel(label: string, value: number): string {
  return `${label}: ${(value * 100).toFixed(0)} percent`;
}

export function ariaCountLabel(label: string, value: number): string {
  return `${label}: ${value}`;
}

export function ariaScoreLabel(label: string, score: number): string {
  return `${label}: ${Math.round(score)} of 100`;
}
