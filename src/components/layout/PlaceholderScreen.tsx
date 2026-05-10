import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PlaceholderScreenProps {
  title: string;
  slice: string;
  description: string;
  acceptanceCriteria: string[];
}

// Used by every placeholder route under (app)/. Communicates portfolio
// scope without faking unfinished features. Each page lists which PRD slice
// will implement it.
export function PlaceholderScreen({
  title,
  slice,
  description,
  acceptanceCriteria,
}: PlaceholderScreenProps) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <header className="flex items-baseline justify-between gap-4">
        <h1 className="font-display text-[28px] leading-tight">{title}</h1>
        <Badge tone="accent">{slice}</Badge>
      </header>

      <p className="max-w-2xl text-[14px] leading-relaxed text-[--color-foreground-muted]">
        {description}
      </p>

      <Card>
        <CardHeader>
          <CardTitle>Slice acceptance criteria</CardTitle>
        </CardHeader>
        <CardBody>
          <ul className="flex flex-col gap-1.5 text-[13px] text-[--color-foreground]">
            {acceptanceCriteria.map((c, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-[--color-foreground-muted]">·</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
