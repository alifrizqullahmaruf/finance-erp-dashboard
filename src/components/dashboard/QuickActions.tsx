"use client";

import Link from "next/link";
import { useSessionStore } from "@/stores/useSessionStore";
import { can, type Feature } from "@/lib/permissions";
import { buttonVariants } from "@/components/ui/button";

// Role-gated quick action links on the Dashboard landing. Viewer hides all
// (no allowed mutating actions per PRD §7) and the section returns null.
export function DashboardQuickActions() {
  const role = useSessionStore((s) => s.currentRole);

  const actions: Array<{ feature: Feature; label: string; href: string }> = [
    { feature: "csv_upload", label: "Upload CSV", href: "/upload" },
    { feature: "review_queue", label: "Review queue", href: "/review" },
    { feature: "transactions_editor", label: "Transactions", href: "/transactions" },
  ];

  const visible = actions.filter((a) => can(role, a.feature));
  if (visible.length === 0) return null;

  return (
    <section
      aria-label="Quick actions"
      className="flex flex-wrap gap-3"
    >
      {visible.map((a) => (
        <Link
          key={a.feature}
          href={a.href}
          className={buttonVariants({ variant: "outline" })}
        >
          {a.label}
        </Link>
      ))}
    </section>
  );
}
