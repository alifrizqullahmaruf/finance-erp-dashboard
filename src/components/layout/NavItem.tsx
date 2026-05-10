"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface NavItemProps {
  href: string;
  label: string;
  icon: React.ReactNode;
  collapsed: boolean;
}

export function NavItem({ href, label, icon, collapsed }: NavItemProps) {
  const pathname = usePathname();
  const active =
    pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      data-nav-item
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-8 items-center gap-2.5 rounded-sm px-3 text-[13px] transition-colors",
        active
          ? "bg-[--color-surface-muted] text-[--color-foreground]"
          : "text-[--color-foreground-muted] hover:bg-[--color-surface-muted] hover:text-[--color-foreground]",
        collapsed && "justify-center px-0",
      )}
      title={collapsed ? label : undefined}
    >
      <span
        className={cn(
          "flex h-4 w-4 items-center justify-center",
          active ? "text-[--color-foreground]" : "text-[--color-foreground-muted]",
        )}
      >
        {icon}
      </span>
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}
