import Link from "next/link";
import type {
  PeriodClosing,
  PeriodClosingStatus,
} from "@/types/report";
import { cn } from "@/lib/utils";
import { StatusChip, type ChipTone } from "./StatusChip";

interface PeriodTimelineProps {
  closings: PeriodClosing[];
  selectedPeriod: string;
}

const STATUS_TONE: Record<PeriodClosingStatus, ChipTone> = {
  closed: "pos",
  ready: "accent",
  in_progress: "warning",
  blocked: "danger",
  open: "muted-dashed",
};

const STATUS_LABEL: Record<PeriodClosingStatus, string> = {
  closed: "closed",
  ready: "ready",
  in_progress: "in progress",
  blocked: "blocked",
  open: "open",
};

// Horizontal 12-month timeline with status chip per cell. Selected period
// uses inset accent ring (quieter than border swap).
export function PeriodTimeline({
  closings,
  selectedPeriod,
}: PeriodTimelineProps) {
  return (
    <nav className="mt-10 mb-10 overflow-x-auto" aria-label="Period closings">
      <ol className="flex gap-px bg-[--color-border] border-y border-[--color-border]">
        {closings.map((p) => {
          const isSelected = p.period === selectedPeriod;
          return (
            <li key={p.period}>
              <Link
                href={`/closing?period=${p.period}`}
                aria-current={isSelected ? "page" : undefined}
                className={cn(
                  "block bg-[--color-surface] hover:bg-[--color-surface-muted]",
                  "px-4 py-3 min-w-[88px]",
                  "flex flex-col gap-1.5 transition-colors duration-150",
                  isSelected &&
                    "bg-[--color-surface-sunken] ring-1 ring-inset ring-[--color-accent]",
                )}
              >
                <span className="text-[11px] uppercase tracking-[0.12em] text-[--color-foreground-muted]">
                  {formatMonth(p.period)}
                </span>
                <StatusChip
                  tone={STATUS_TONE[p.status]}
                  label={STATUS_LABEL[p.status]}
                />
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function formatMonth(period: string): string {
  // YYYY-MM → "Apr 2026"
  const [y, mo] = period.split("-").map(Number);
  const date = new Date(Date.UTC(y, mo - 1, 1));
  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
