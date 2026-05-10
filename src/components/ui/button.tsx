import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[--color-accent] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[--color-foreground] text-[--color-surface] hover:bg-[--color-foreground]/90",
        outline:
          "border border-[--color-border] bg-transparent text-[--color-foreground] hover:bg-[--color-surface-muted]",
        ghost:
          "bg-transparent text-[--color-foreground] hover:bg-[--color-surface-muted]",
        accent:
          "bg-[--color-accent] text-[--color-surface] hover:bg-[--color-accent-emphasis]",
      },
      size: {
        sm: "h-7 rounded-sm px-2 text-xs",
        md: "h-9 rounded-md px-3",
        lg: "h-10 rounded-md px-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };
