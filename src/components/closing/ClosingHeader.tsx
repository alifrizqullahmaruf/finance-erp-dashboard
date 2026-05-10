import type { PeriodClosingStatus } from "@/types/report";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { PeriodSelector } from "./PeriodSelector";

const STATUS_TONE: Record<PeriodClosingStatus, BadgeProps["tone"]> = {
  closed: "success",
  ready: "accent",
  in_progress: "warning",
  blocked: "danger",
  open: "neutral",
};

const STATUS_LABEL: Record<PeriodClosingStatus, string> = {
  closed: "closed",
  ready: "ready",
  in_progress: "in progress",
  blocked: "blocked",
  open: "open",
};

interface ClosingHeaderProps {
  period: string;
  status: PeriodClosingStatus;
  allPeriods: string[];
  closeAction?: React.ReactNode;
}

// Page header strip: title + period selector + status badge + close action
// slot. Server-renderable composer; only PeriodSelector is Client-side.
export function ClosingHeader({
  period,
  status,
  allPeriods,
  closeAction,
}: ClosingHeaderProps) {
  return (
    <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 border-b border-[--color-border] pb-4">
      <div className="flex flex-wrap items-baseline gap-4">
        <h1 className="font-display text-[28px] leading-tight">Closing</h1>
        <PeriodSelector currentPeriod={period} allPeriods={allPeriods} />
        <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
      </div>
      {closeAction && <div>{closeAction}</div>}
    </header>
  );
}
