"use client";

import { useState } from "react";
import type { AnonymizeResult, DetectedEntity } from "@/lib/anonymize/types";

function confidenceLabel(score: number): string {
  if (score >= 0.8) return "High";
  if (score >= 0.55) return "Medium";
  return "Low";
}

function Group({
  title,
  items,
}: {
  title: string;
  items: DetectedEntity[];
}) {
  return (
    <div className="flex h-[220px] flex-col rounded-xl border border-border bg-card p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium">{title}</h3>
        <span className="text-xs text-muted-foreground">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">None detected</p>
      ) : (
        <ul className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto">
          {items.map((item) => (
            <li key={item.id} className="text-sm">
              <div className="flex items-start justify-between gap-3">
                <span className="break-words text-foreground">{item.text}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {item.action === "preserved" ? "kept" : item.action}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {confidenceLabel(item.confidence)} confidence
                {item.replacement && item.action !== "preserved"
                  ? ` · ${item.text} → ${item.replacement || "removed"}`
                  : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DetectionSummaryPanel({ result }: { result: AnonymizeResult }) {
  const { summary } = result;
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-sm font-medium">Detection summary</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Counts below come from the current prompt. Nothing is estimated.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Privacy risk</p>
          <p className="mt-1 text-sm font-medium capitalize">{result.risk.level}</p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{result.risk.disclaimer}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Validation</p>
          <p className="mt-1 text-sm font-medium">{result.validation.statusLabel}</p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Residual findings: {result.validation.residualCount}. This is not a guarantee of anonymity.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Needs review</p>
          <p className="mt-1 text-sm font-medium">{result.uncertain.length}</p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Low-confidence detections are left unchanged so you can decide.
          </p>
        </div>
      </div>

      {result.risk.factors.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-medium">Why this risk level</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {result.risk.factors.map((factor) => (
              <li key={factor.id}>{factor.label}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-medium">Residual PII validation</h3>
        <p className="mt-2 text-sm">{result.validation.statusLabel}</p>
        {result.validation.highRiskFindings.length > 0 && (
          <p className="mt-2 text-sm text-muted-foreground">
            High-risk findings: {result.validation.highRiskFindings.join(", ")}
          </p>
        )}
        {result.validation.residualFindings.length > 0 && (
          <ul className="mt-2 space-y-2 text-sm">
            {result.validation.residualFindings.map((finding) => (
              <li key={`${finding.type}:${finding.span}`}>
                <p>
                  {finding.type} · {finding.severity} · {finding.span}
                </p>
                <p className="text-xs text-muted-foreground">{finding.suggestion}</p>
              </li>
            ))}
          </ul>
        )}
        {result.validation.warnings.length > 0 && (
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {result.validation.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        )}
        <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
          {result.validation.remediation.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Group title="Personal identifiers detected" items={summary.personalIdentifiers} />
        <Group title="Contact details detected" items={summary.contactDetails} />
        <Group title="Locations detected" items={summary.locations} />
        <Group title="Organizations detected" items={summary.organizations} />
        <Group title="Financial identifiers detected" items={summary.financialIdentifiers} />
        <Group title="Medical identifiers detected" items={summary.medicalIdentifiers} />
        <Group title="Contextual identifiers detected" items={summary.contextualIdentifiers} />
      </div>

      {result.explanations.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-medium">What changed</h3>
          <ul className="mt-3 max-h-[240px] space-y-2 overflow-y-auto">
            {result.explanations.map((item) => (
              <li key={item.id} className="text-sm">
                <p className="break-words">
                  {item.original} → {item.replacement}
                </p>
                <p className="text-xs text-muted-foreground">{item.reason}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        className="text-sm text-muted-foreground underline underline-offset-4"
        onClick={() => setShowAdvanced((current) => !current)}
      >
        {showAdvanced ? "Hide advanced details" : "Show advanced details"}
      </button>

      {showAdvanced && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-medium">Detection explanation</h3>
          <ul className="mt-3 max-h-[240px] space-y-2 overflow-y-auto text-sm">
            {result.entities.map((entity) => (
              <li key={entity.id}>
                <p>
                  {entity.text} · {entity.type} · {entity.confidence.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {entity.explanation ?? entity.source}
                  {entity.recognizer ? ` · ${entity.recognizer}` : ""}
                  {entity.riskCategory ? ` · ${entity.riskCategory} risk` : ""}
                  {entity.recommendedOperator ? ` · suggested ${entity.recommendedOperator}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.uncertain.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-medium">Uncertain detections</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            These matches were weak, so Anony did not rewrite them automatically.
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            {result.uncertain.map((item) => (
              <li key={item.id}>
                {item.text} · {item.type}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
