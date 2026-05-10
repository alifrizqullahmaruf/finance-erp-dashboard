import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
  {
    variants: {
      tone: {
        neutral:
          "border-[--color-border] bg-[--color-surface-muted] text-[--color-foreground-muted]",
        success:
          "border-[--color-pos]/40 bg-[--color-pos]/10 text-[--color-pos]",
        warning:
          "border-[--color-warning]/40 bg-[--color-warning]/10 text-[--color-warning]",
        danger:
          "border-[--color-neg]/40 bg-[--color-neg]/10 text-[--color-neg]",
        accent:
          "border-[--color-accent]/40 bg-[--color-accent]/10 text-[--color-accent]",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ tone, className }))}
      {...props}
    />
  );
}
