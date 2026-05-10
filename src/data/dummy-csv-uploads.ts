import {
  accountId as toAccountId,
  csvUploadId,
  userId,
} from "@/types/_brand";
import type { CSVUpload, UploadStatus } from "@/types/account";
import { dateInMonth, intBetween, mockSha256, monthsSpan, pick, seededRng } from "./_seed";
import { getDummyAccounts } from "./dummy-accounts";
import { getDummyCSVTemplates } from "./dummy-csv-templates";

const STATUSES: UploadStatus[] = [
  "validated",
  "validated",
  "validated",
  "uploaded",
  "warning",
  "error",
  "duplicate",
];

// 50 CSV uploads spanning the 12-month rolling window. Per PRD §12.
export function getDummyCSVUploads(seed = 42): CSVUpload[] {
  const rng = seededRng(seed);
  const accounts = getDummyAccounts();
  const templates = getDummyCSVTemplates();
  const months = monthsSpan();
  const uploaders = [userId("user_00001"), userId("user_00002")];

  const uploads: CSVUpload[] = [];
  for (let i = 1; i <= 50; i++) {
    const acc = accounts[i % accounts.length];
    const template = pick(rng, templates);
    const period = pick(rng, months);
    const status = pick(rng, STATUSES);
    const validationMessages =
      status === "warning"
        ? ["Balance continuity warning: 1 row off by < $5"]
        : status === "error"
          ? ["Required column 'amount' missing"]
          : status === "duplicate"
            ? ["Source UID already imported in this period"]
            : [];
    uploads.push({
      id: csvUploadId(`upl_${String(i).padStart(5, "0")}`),
      accountId: toAccountId(acc.id),
      fileName: `${template.name.toLowerCase().replace(/\s+/g, "-")}-${period}.csv`,
      templateName: template.name,
      sourceUid: mockSha256(rng),
      period,
      uploadedAt: `${dateInMonth(rng, period)}T${String(intBetween(rng, 8, 22)).padStart(2, "0")}:${String(intBetween(rng, 0, 59)).padStart(2, "0")}:00.000Z`,
      uploadedBy: pick(rng, uploaders),
      status,
      rowCount: intBetween(rng, 12, 480),
      validationMessages,
    });
  }
  return uploads;
}
