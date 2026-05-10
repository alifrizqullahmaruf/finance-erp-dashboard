// Seeded PRNG (mulberry32) — deterministic across runs for stable
// screenshots and acceptance tests. Default seed 42.

export type Rng = () => number;

export function seededRng(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(rng: Rng, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function intBetween(rng: Rng, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function floatBetween(rng: Rng, min: number, max: number): number {
  return rng() * (max - min) + min;
}

export function chance(rng: Rng, probability: number): boolean {
  return rng() < probability;
}

export function id(prefix: string, n: number): string {
  return `${prefix}_${String(n).padStart(5, "0")}`;
}

// 12-month rolling window ending at today (deterministic per current month).
export function monthsSpan(referenceDate = new Date()): string[] {
  const out: string[] = [];
  const y = referenceDate.getUTCFullYear();
  const m = referenceDate.getUTCMonth(); // 0-11
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(y, m - i, 1));
    out.push(
      `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`,
    );
  }
  return out;
}

// Random ISO date within a YYYY-MM month.
export function dateInMonth(rng: Rng, period: string): string {
  const [y, mo] = period.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const day = intBetween(rng, 1, daysInMonth);
  return `${period}-${String(day).padStart(2, "0")}`;
}

// Mock SHA-256-shaped hex string (64 chars).
export function mockSha256(rng: Rng): string {
  const HEX = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < 64; i++) out += HEX[Math.floor(rng() * 16)];
  return out;
}
