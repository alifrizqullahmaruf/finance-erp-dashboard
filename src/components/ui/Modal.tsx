"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  className?: string;
  children: React.ReactNode;
}

// Native <dialog> element + createPortal. WCAG focus trap is built-in to
// the browser implementation; ESC closes for free; Tab cycles inside.
export function Modal({
  isOpen,
  onClose,
  titleId,
  className,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      previouslyFocused.current = document.activeElement as HTMLElement;
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
      previouslyFocused.current?.focus();
    }
  }, [isOpen]);

  // SSR-safe portal target. Modal only opens via client state (isOpen),
  // so server renders null and client renders the dialog — no hydration
  // mismatch because nothing visible exists in either tree until user opens.
  if (typeof document === "undefined") return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(e) => {
        // ESC dispatches `cancel` first, then `close`. preventDefault on
        // cancel lets us decide whether to close (here: yes).
        e.preventDefault();
        onClose();
      }}
      aria-labelledby={titleId}
      className={cn(
        "p-0 bg-[--color-surface] text-[--color-foreground]",
        "border border-[--color-border]",
        "shadow-[0_24px_64px_-16px_oklch(22%_0.012_270/0.18)]",
        "backdrop:bg-[oklch(22%_0.012_270/0.42)] backdrop:backdrop-blur-[2px]",
        "max-h-[80vh] overflow-y-auto",
        className,
      )}
    >
      {children}
    </dialog>,
    document.body,
  );
}
