"use client";

import Link from "next/link";
import type { Account, CSVUpload, UploadStatus } from "@/types/account";
import { useSessionStore } from "@/stores/useSessionStore";
import { can } from "@/lib/permissions";
import { StatusChip, type ChipTone } from "./StatusChip";

interface AccountUploadStatusProps {
  accounts: Account[];
  uploads: CSVUpload[];
  period: string;
}

interface AccountRow {
  account: Account;
  status: UploadStatus;
  lastUploadedAt: string | null;
}

const STATUS_TONE: Record<UploadStatus, ChipTone> = {
  uploaded: "accent",
  validated: "pos",
  warning: "warning",
  error: "danger",
  duplicate: "warning", // dashed via separate prop on chip
  not_uploaded: "muted-dashed",
};

const STATUS_LABEL: Record<UploadStatus, string> = {
  uploaded: "uploaded",
  validated: "validated",
  warning: "warning",
  error: "error",
  duplicate: "duplicate",
  not_uploaded: "not uploaded",
};

// 25 accounts × selected period in 5-column grid. Click cell → filtered
// upload screen for that account+period.
export function AccountUploadStatus({
  accounts,
  uploads,
  period,
}: AccountUploadStatusProps) {
  const rows: AccountRow[] = accounts
    .filter((a) => a.isActive)
    .map((account) => {
      const accountUploads = uploads.filter(
        (u) => u.accountId === account.id && u.period === period,
      );
      const latest = accountUploads.sort((a, b) =>
        b.uploadedAt.localeCompare(a.uploadedAt),
      )[0];
      const status: UploadStatus = latest?.status ?? "not_uploaded";
      return {
        account,
        status,
        lastUploadedAt: latest?.uploadedAt ?? null,
      };
    });

  const role = useSessionStore((s) => s.currentRole);
  const isInteractive = can(role, "csv_upload");

  return (
    <section className="mt-10">
      <header className="mb-3 flex items-baseline justify-between">
        <h2 className="font-display text-[20px]">Account upload status</h2>
        <span className="num text-[12px] text-[--color-foreground-muted]">
          {rows.length} accounts · {period}
        </span>
      </header>
      <ol className="grid grid-cols-5 gap-px bg-[--color-border] border border-[--color-border] max-md:grid-cols-2 max-sm:grid-cols-1">
        {rows.map(({ account, status, lastUploadedAt }) => {
          const cellContent = (
            <>
              <span className="text-[12px] text-[--color-foreground] line-clamp-1">
                {account.name}
              </span>
              <StatusChip
                tone={STATUS_TONE[status]}
                label={STATUS_LABEL[status]}
              />
              <time className="num text-[10px] text-[--color-foreground-muted]">
                {lastUploadedAt ? formatTimestamp(lastUploadedAt) : "—"}
              </time>
            </>
          );
          const cellClass =
            "bg-[--color-surface] flex flex-col gap-1.5 px-3 py-3 text-left min-h-18 transition-colors";
          return (
            <li key={account.id}>
              {isInteractive ? (
                <Link
                  href={`/upload?account=${account.id}&period=${period}`}
                  className={`${cellClass} hover:bg-[--color-surface-muted]`}
                >
                  {cellContent}
                </Link>
              ) : (
                <div className={cellClass}>{cellContent}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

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
