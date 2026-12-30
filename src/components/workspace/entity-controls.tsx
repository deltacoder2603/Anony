"use client";

import type { DetectedEntity, OperatorName } from "@/lib/anonymize/types";

const OPERATORS: Array<{ id: OperatorName | "default"; label: string }> = [
  { id: "default", label: "Policy default" },
  { id: "preserve", label: "Preserve" },
  { id: "redact", label: "Redact" },
  { id: "replace", label: "Replace" },
  { id: "generalize", label: "Generalize" },
  { id: "pseudonymize", label: "Pseudonymize" },
  { id: "mask", label: "Mask" },
];

function confidenceLabel(score: number): string {
  if (score >= 0.8) return "High";
  if (score >= 0.55) return "Medium";
  return "Low";
}

export function EntityControls({
  entities,
  overrides,
  onChange,
}: {
  entities: DetectedEntity[];
  overrides: Record<string, OperatorName>;
  onChange: (entityId: string, operator: OperatorName | "default") => void;
}) {
  if (entities.length === 0) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="text-sm font-medium">Detected entities</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Preserve, redact, or replace individual detections. Masking is not complete anonymization.
          </p>
        </div>
        <span className="text-xs text-muted-foreground">{entities.length}</span>
      </div>
      <ul className="mt-3 max-h-[280px] space-y-2 overflow-y-auto">
        {entities.map((entity) => (
          <li
            key={entity.id}
            className="flex flex-col gap-2 rounded-xl border border-border bg-background px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate text-sm">{entity.text}</p>
              <p className="text-xs text-muted-foreground">
                {entity.type} · {confidenceLabel(entity.confidence)} confidence
                {entity.replacement && entity.action !== "preserved" ? ` · ${entity.replacement}` : ""}
              </p>
            </div>
            <select
              className="h-8 rounded-lg border border-border bg-card px-2 text-xs"
              value={overrides[entity.id] ?? "default"}
              onChange={(event) => onChange(entity.id, event.target.value as OperatorName | "default")}
              aria-label={`Operator for ${entity.text}`}
            >
              {OPERATORS.map((operator) => (
                <option key={operator.id} value={operator.id}>
                  {operator.label}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </section>
  );
}
