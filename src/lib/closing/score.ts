import type { Blocker } from "./blockers";

// Equal-weight readiness: each of 6 blocker categories contributes equally.
// Score = 100 × (1 - blockerCount / total). Score 100 = ready to close.
export function readinessScore(blockers: Blocker[]): number {
  if (blockers.length === 0) return 100;
  const blockerCount = blockers.filter((b) => b.status === "blocking").length;
  return Math.round(100 * (1 - blockerCount / blockers.length));
}
