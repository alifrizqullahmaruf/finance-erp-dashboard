import { PlaceholderScreen } from "@/components/layout/PlaceholderScreen";

export default function UploadPage() {
  return (
    <PlaceholderScreen
      title="CSV Upload"
      slice="Slice 2 · Coming next"
      description="Drag-and-drop CSV from 25 accounts; auto-detect template, validate balance continuity, generate SHA-256 source UID, and import to staging. Mock CSV parser engine."
      acceptanceCriteria={[
        "25-account upload checklist with status badges",
        "CSV preview table after upload",
        "Duplicate-source-UID detection",
        "Balance continuity check",
        "Template badge displayed per upload",
      ]}
    />
  );
}
