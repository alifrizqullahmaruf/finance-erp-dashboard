import { transferMatchId } from "@/types/_brand";
import type {
  Transaction,
  TransferMatch,
  TransferMatchStatus,
} from "@/types/transaction";
import { chance, pick, seededRng } from "./_seed";

// Pair up transfer-typed transactions into 50 matches. Anything left over
// stays unmatched (will be picked up by the transfer-matcher engine in
// slice 5).
export function getDummyTransferMatches(
  transactions: Transaction[],
  seed = 42,
  target = 50,
): TransferMatch[] {
  const rng = seededRng(seed);
  const transfers = transactions.filter((t) => t.type === "transfer");
  const matches: TransferMatch[] = [];
  const used = new Set<string>();

  for (let i = 0; i < transfers.length - 1 && matches.length < target; i += 2) {
    const a = transfers[i];
    const b = transfers[i + 1];
    if (used.has(a.id) || used.has(b.id)) continue;
    used.add(a.id);
    used.add(b.id);
    const status: TransferMatchStatus = chance(rng, 0.7)
      ? "confirmed"
      : chance(rng, 0.5)
        ? "suggested"
        : "rejected";
    matches.push({
      id: transferMatchId(`tm_${String(matches.length + 1).padStart(5, "0")}`),
      sourceTransactionId: a.id,
      targetTransactionId: b.id,
      confidence: Math.round((0.7 + rng() * 0.29) * 100) / 100,
      matchedBy: pick(rng, ["system", "manual"] as const),
      status,
    });
  }
  return matches;
}
