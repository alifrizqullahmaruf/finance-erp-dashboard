import { cn } from "@/lib/utils";

interface SecondaryKpiProps {
  label: string;
  display: string;
  ariaLabel: string;
  isNegative?: boolean;
  caption?: string; // small muted line under value (e.g. "8 of 12 required")
}

// One cell in the 3×3 secondary grid. Fraunces 32px regular tabular.
export function SecondaryKpi({
  label,
  display,
  ariaLabel,
  isNegative,
  caption,
}: SecondaryKpiProps) {
  return (
    <div className="bg-[--color-surface] px-6 py-7 flex flex-col gap-3 min-h-[120px]">
      <p className="text-[11px] uppercase tracking-[0.12em] text-[--color-foreground-muted]">
        {label}
      </p>
      <p
        aria-label={ariaLabel}
        title={display}
        className={cn(
          "kpi-secondary tabular-nums whitespace-nowrap overflow-hidden text-ellipsis",
          isNegative && "text-[--color-neg]",
        )}
      >
        {display}
      </p>
      {caption && (
        <p className="text-[11px] text-[--color-foreground-muted] num">
          {caption}
        </p>
      )}
    </div>
  );
}
