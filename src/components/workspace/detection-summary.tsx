import type { DetectedEntity, DetectionSummary } from "@/lib/anonymize/types";

function Group({
  title,
  items,
}: {
  title: string;
  items: DetectedEntity[];
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium">{title}</h3>
        <span className="text-xs text-muted-foreground">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">None detected</p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
              <span className="text-foreground">{item.text}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {item.action === "preserved" ? "kept" : item.action}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DetectionSummaryPanel({ summary }: { summary: DetectionSummary }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-medium">Detection summary</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Counts below come from the current prompt. Nothing is estimated.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <Group title="Personal identifiers detected" items={summary.personalIdentifiers} />
        <Group title="Locations detected" items={summary.locations} />
        <Group title="Organizations detected" items={summary.organizations} />
        <Group title="Contact details detected" items={summary.contactDetails} />
        <Group title="Contextual identifiers generalized" items={summary.contextualIdentifiers} />
      </div>
    </section>
  );
}
