import { cn } from "@/lib/utils";

export type ChipTone =
  | "pos"
  | "accent"
  | "warning"
  | "danger"
  | "muted"
  | "muted-dashed";

const TONE: Record<ChipTone, string> = {
  pos: "bg-[oklch(40%_0.07_155/0.12)] text-[--color-pos] border border-[oklch(40%_0.07_155/0.20)]",
  accent:
    "bg-[oklch(48%_0.07_195/0.12)] text-[--color-accent] border border-[oklch(48%_0.07_195/0.20)]",
  warning:
    "bg-[oklch(70%_0.13_75/0.16)] text-[--color-warning] border border-[oklch(70%_0.13_75/0.24)]",
  danger:
    "bg-[oklch(54%_0.16_25/0.12)] text-[--color-danger] border border-[oklch(54%_0.16_25/0.20)]",
  muted: "text-[--color-foreground-muted] border border-[--color-border]",
  "muted-dashed":
    "text-[--color-foreground-muted] border border-dashed border-[--color-border]",
};

interface StatusChipProps {
  tone: ChipTone;
  label: string;
  className?: string;
}

// Inline status chip used by PeriodTimeline + AccountUploadStatus + others.
// Mono numerals + uppercase + tracked: reads as token, not body text.
export function StatusChip({ tone, label, className }: StatusChipProps) {
  return (
    <span
      className={cn(
        "num inline-flex w-fit items-center px-1.5 py-0.5 rounded-sm",
        "text-[10px] uppercase tracking-[0.06em] leading-none",
        TONE[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}
