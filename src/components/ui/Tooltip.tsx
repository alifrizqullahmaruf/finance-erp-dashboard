"use client";

import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  position?: "top" | "bottom";
}

// Minimal tooltip: hover + focus trigger, ESC dismisses, role="tooltip"
// associated via aria-describedby. No animation (single-coordinated-
// entrance discipline). Trigger wrapper is focusable so keyboard users
// also get the tooltip.
export function Tooltip({
  content,
  children,
  className,
  position = "bottom",
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <span className={cn("relative inline-block", className)}>
      <span
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        tabIndex={0}
        className="outline-none focus-visible:ring-1 focus-visible:ring-[--color-accent] focus-visible:ring-offset-2 focus-visible:ring-offset-[--color-surface] rounded-sm"
      >
        {children}
      </span>
      {open && (
        <span
          id={id}
          role="tooltip"
          className={cn(
            "absolute left-0 z-50 max-w-xs whitespace-normal",
            position === "top" ? "bottom-full mb-2" : "top-full mt-2",
            "border border-[--color-border] bg-[--color-surface] px-3 py-2",
            "text-[12px] leading-relaxed text-[--color-foreground]",
            "shadow-[0_8px_24px_-12px_oklch(22%_0.012_270/0.18)]",
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
