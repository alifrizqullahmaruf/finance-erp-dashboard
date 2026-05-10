import { PlaceholderScreen } from "@/components/layout/PlaceholderScreen";

export default function ReviewPage() {
  return (
    <PlaceholderScreen
      title="Review Queue"
      slice="Slice 3 · Pending"
      description="Transactions with mock-AI confidence < 0.85 surface here for accept / correct / create-rule workflow. Foundation seeds ~100 review-queue transactions in dummy data."
      acceptanceCriteria={[
        "Review cards with AI suggestion + confidence score + reason",
        "Accept / correct / create-rule actions",
        "Bulk accept",
        "Filter by account / category / confidence",
        "Mark reviewed transactions and remove from queue",
      ]}
    />
  );
}
