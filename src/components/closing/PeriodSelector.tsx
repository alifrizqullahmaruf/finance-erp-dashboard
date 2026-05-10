"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";

interface PeriodSelectorProps {
  currentPeriod: string;
  allPeriods: string[];
}

// Client Component. useTransition keeps the UI responsive while the Server
// Component re-renders with new searchParams. router.push (NOT refresh)
// keeps URL canonical and shareable.
export function PeriodSelector({
  currentPeriod,
  allPeriods,
}: PeriodSelectorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <select
      value={currentPeriod}
      disabled={isPending}
      onChange={(e) => {
        const period = e.target.value;
        startTransition(() => {
          router.push(`/closing?period=${period}`);
        });
      }}
      aria-label="Select closing period"
      className={cn(
        "font-mono text-[12px] uppercase tracking-[0.06em]",
        "px-2 py-1 rounded-sm cursor-pointer",
        "border border-[--color-border] bg-[--color-surface]",
        "hover:bg-[--color-surface-muted]",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[--color-accent]",
        isPending && "opacity-60 cursor-wait",
      )}
    >
      {allPeriods.map((p) => (
        <option key={p} value={p}>
          {p}
        </option>
      ))}
    </select>
  );
}
