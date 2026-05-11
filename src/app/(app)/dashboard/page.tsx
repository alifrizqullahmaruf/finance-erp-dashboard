import Link from "next/link";
import { getDummyDataset } from "@/data";
import { aggregate } from "@/lib/closing";
import { resolvePeriod } from "@/lib/closing/period-resolver";
import { ariaAmountLabel, formatAmount } from "@/lib/format";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { SecondaryKpi } from "@/components/closing/SecondaryKpi";
import { StatusChip, type ChipTone } from "@/components/closing/StatusChip";
import { DashboardQuickActions } from "@/components/dashboard/QuickActions";
import type { AuditAction } from "@/types/audit";
import type { PeriodClosingStatus } from "@/types/report";

const PERIOD_TONE: Record<PeriodClosingStatus, ChipTone> = {
  closed: "pos",
  ready: "accent",
  in_progress: "warning",
  blocked: "danger",
  open: "muted-dashed",
};

const AUDIT_TONE: Record<AuditAction, BadgeProps["tone"]> = {
  create: "accent",
  update: "neutral",
  delete: "danger",
  close: "success",
  reopen: "warning",
};

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

// Dashboard landing — Server Component. Reads the same dataset as /closing;
// uses pure aggregate() for the latest period's 3 headline KPIs. Triptych
// hero stays exclusive to /closing — here KPIs are .kpi-secondary scale.
export default function DashboardPage() {
  const dataset = getDummyDataset();
  const period = resolvePeriod(undefined, dataset.periodClosings);
  const periodClosing = dataset.periodClosings.find((p) => p.period === period);
  const owner = dataset.users.find((u) => u.role === "owner");
  const userById = new Map(dataset.users.map((u) => [u.id, u.name] as const));

  const kpis = aggregate({
    period,
    accounts: dataset.accounts,
    transactions: dataset.transactions,
    csvUploads: dataset.csvUploads,
    transferMatches: dataset.transferMatches,
    inventoryClosings: dataset.inventoryClosings,
    periodClosings: dataset.periodClosings,
    baseCurrency: dataset.business.baseCurrency,
  });

  const recentAudits = [...dataset.auditLogs]
    .sort((a, b) => b.performedAt.localeCompare(a.performedAt))
    .slice(0, 5);

  return (
    <div className="flex min-w-0 flex-col gap-8">
      {/* 1. Welcome strip */}
      <header className="border-b border-[--color-border] pb-4">
        <h1 className="font-display text-[28px] leading-tight">Dashboard</h1>
        <p className="mt-2 flex flex-wrap items-baseline gap-2 text-[13px] text-[--color-foreground-muted]">
          <span>
            Welcome back,{" "}
            <span className="text-[--color-foreground]">
              {owner?.name ?? "Owner"}
            </span>
            .
          </span>
          <span>Current period:</span>
          <StatusChip
            tone={PERIOD_TONE[periodClosing?.status ?? "open"]}
            label={period}
          />
        </p>
      </header>

      {/* 2. Mini KPI preview — secondary scale, never hero (Triptych is exclusive to /closing) */}
      <section aria-label="Period totals">
        <div className="grid grid-cols-3 gap-px bg-[--color-border] border-y border-[--color-border] max-md:grid-cols-1 max-md:gap-0">
          <SecondaryKpi
            label="Total Revenue"
            display={formatAmount(kpis.totalRevenue)}
            ariaLabel={ariaAmountLabel(
              "Total Revenue",
              kpis.totalRevenue,
              kpis.currency,
            )}
          />
          <SecondaryKpi
            label="Total Expenses"
            display={formatAmount(kpis.totalExpense)}
            ariaLabel={ariaAmountLabel(
              "Total Expenses",
              kpis.totalExpense,
              kpis.currency,
            )}
          />
          <SecondaryKpi
            label="Net Profit"
            display={formatAmount(kpis.netProfit)}
            ariaLabel={ariaAmountLabel(
              "Net Profit",
              kpis.netProfit,
              kpis.currency,
            )}
            isNegative={kpis.netProfit < 0}
          />
        </div>
        <Link
          href={`/closing?period=${period}`}
          className="mt-3 inline-block text-[12px] uppercase tracking-[0.08em] text-[--color-accent] hover:text-[--color-accent-emphasis] hover:underline underline-offset-4"
        >
          Open closing dashboard →
        </Link>
      </section>

      {/* 3. Recent activity */}
      <section className="border border-[--color-border]" aria-label="Recent activity">
        <header className="flex items-baseline justify-between border-b border-[--color-border] px-6 py-3">
          <h2 className="font-display text-[20px]">Recent activity</h2>
          <span className="num text-[11px] text-[--color-foreground-muted]">
            last {recentAudits.length}
          </span>
        </header>
        <ol>
          {recentAudits.map((a) => (
            <li
              key={a.id}
              className="grid grid-cols-[auto_1fr_auto] items-baseline gap-4 border-b border-[--color-border] px-6 py-3 last:border-b-0 max-md:grid-cols-1"
            >
              <time className="num text-[11px] text-[--color-foreground-muted]">
                {formatTimestamp(a.performedAt)}
              </time>
              <div className="flex flex-wrap items-baseline gap-2">
                <Badge tone={AUDIT_TONE[a.action]}>{a.action}</Badge>
                <span className="text-[13px] text-[--color-foreground]">
                  {a.entityType.replace("_", " ")}
                </span>
                <span className="num text-[11px] text-[--color-foreground-muted]">
                  {a.entityId}
                </span>
              </div>
              <span className="text-[11px] text-[--color-foreground-muted]">
                {userById.get(a.performedBy) ?? a.performedBy}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Quick actions (role-gated, Client) */}
      <DashboardQuickActions />
    </div>
  );
}
