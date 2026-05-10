import { cn } from "@/lib/utils";

interface TriptychKpiProps {
  label: string;
  display: string;
  ariaLabel: string;
  isNegative?: boolean;
  unitSuffix?: string; // e.g. "%" rendered smaller + muted (score cell)
  footer?: React.ReactNode; // e.g. progress arc under the score
}

// One Triptych cell — label + Fraunces 88px Light value + optional footer.
// Stays presentational; parent (Triptych) decides which cell gets a Tooltip
// or other interactivity.
export function TriptychKpi({
  label,
  display,
  ariaLabel,
  isNegative,
  unitSuffix,
  footer,
}: TriptychKpiProps) {
  return (
    <div
      role="group"
      aria-roledescription="key performance indicator"
      className="bg-[--color-surface] px-8 pt-10 pb-12 min-h-[200px] flex flex-col justify-end max-lg:border-b max-lg:border-[--color-border]"
    >
      <p className="text-[11px] uppercase tracking-[0.14em] text-[--color-foreground-muted] font-sans mb-6">
        {label}
      </p>
      <p
        aria-label={ariaLabel}
        className={cn("kpi-hero", isNegative && "text-[--color-neg]")}
      >
        {display}
        {unitSuffix && (
          <span className="text-[44px] align-top ml-1 text-[--color-foreground-muted]">
            {unitSuffix}
          </span>
        )}
      </p>
      {footer && <div className="mt-3">{footer}</div>}
    </div>
  );
}
