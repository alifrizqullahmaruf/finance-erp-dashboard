import { cn } from "@/lib/utils";

// Whisper-thin progress arc behind the readiness score number. Color
// mapping locks deep teal --color-accent for score=100 only — the single
// "go" signal in the entire app.
export function ScoreArc({ score }: { score: number }) {
  const tone =
    score === 100
      ? "text-[--color-accent]"
      : score >= 50
        ? "text-[--color-foreground-muted]"
        : "text-[--color-warning]";

  // Bar length proportional to score
  const widthPct = Math.max(0, Math.min(100, score));

  return (
    <div
      className={cn("w-32 opacity-60", tone)}
      aria-hidden="true"
    >
      <svg viewBox="0 0 128 2" preserveAspectRatio="none" className="h-1 w-full">
        <line
          x1={0}
          y1={1}
          x2={128}
          y2={1}
          stroke="currentColor"
          strokeWidth={0.5}
          opacity={0.3}
        />
        <line
          x1={0}
          y1={1}
          x2={(128 * widthPct) / 100}
          y2={1}
          stroke="currentColor"
          strokeWidth={1.5}
        />
      </svg>
    </div>
  );
}
