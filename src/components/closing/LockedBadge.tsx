import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

// Inline locked-state badge. Used by Phase 5 (closed-period chip in
// ClosingHeader) and consumed by slice 4 (Transactions Editor) once
// transactions in closed periods need a lock indicator. Color stays
// muted — locked is informational neutrality, NOT alert.
export function LockedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm",
        "border border-[--color-border] bg-[--color-surface-muted]",
        "px-1.5 py-0.5",
        "text-[10px] uppercase tracking-[0.1em]",
        "text-[--color-foreground-muted]",
        className,
      )}
    >
      <Lock
        size={10}
        strokeWidth={1.75}
        className="text-[--color-foreground-muted]"
        aria-hidden
      />
      Locked
    </span>
  );
}
