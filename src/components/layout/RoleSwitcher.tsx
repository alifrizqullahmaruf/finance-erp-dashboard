"use client";

import { useShallow } from "zustand/react/shallow";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { useSessionStore } from "@/stores/useSessionStore";
import type { UserRole } from "@/types/user";
import { cn } from "@/lib/utils";

const ROLES: UserRole[] = ["owner", "admin", "viewer"];

/*
 * Dev-only role switcher. Reads as scaffolding (mono uppercase + dashed
 * border + DEV prefix), explicit tooltip about reset-on-reload. Not
 * persisted — PRD §5 mandates no real auth.
 */
export function RoleSwitcher() {
  const { currentRole, switchRole } = useSessionStore(
    useShallow((s) => ({
      currentRole: s.currentRole,
      switchRole: s.switchRole,
    })),
  );
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "font-mono text-[12px] uppercase tracking-[0.08em] px-2 py-1",
          "border border-dashed border-[--color-border] rounded-sm",
          "text-[--color-foreground] hover:bg-[--color-surface-muted]",
          "flex items-center gap-1.5",
        )}
        title="Dev role switcher · resets on reload"
      >
        <span className="text-[10px] text-[--color-warning]">DEV</span>
        <span>{currentRole.toUpperCase()}</span>
        <ChevronDown size={12} aria-hidden />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <ul
            role="listbox"
            className={cn(
              "absolute right-0 top-full z-20 mt-1 min-w-32",
              "border border-dashed border-[--color-border] bg-[--color-surface]",
              "rounded-sm py-1 shadow-sm",
            )}
          >
            {ROLES.map((role) => (
              <li key={role}>
                <button
                  type="button"
                  role="option"
                  aria-selected={role === currentRole}
                  onClick={() => {
                    switchRole(role);
                    setOpen(false);
                  }}
                  className={cn(
                    "block w-full px-2 py-1 text-left",
                    "font-mono text-[12px] uppercase tracking-[0.08em]",
                    role === currentRole
                      ? "bg-[--color-surface-muted] text-[--color-foreground]"
                      : "text-[--color-foreground-muted] hover:bg-[--color-surface-muted] hover:text-[--color-foreground]",
                  )}
                >
                  {role}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
