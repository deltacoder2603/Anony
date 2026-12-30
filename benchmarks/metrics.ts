import type { DetectedEntity } from "../src/lib/anonymize/types";
import type { ExpectedEntity } from "./dataset";

export interface Span {
  start: number;
  end: number;
}

export function findSpan(prompt: string, text: string): Span | null {
  const start = prompt.toLowerCase().indexOf(text.toLowerCase());
  if (start === -1) return null;
  return { start, end: start + text.length };
}

export function overlaps(a: Span, b: Span): boolean {
  return a.start < b.end && a.end > b.start;
}

export function scoreDetection(
  prompt: string,
  expected: ExpectedEntity[],
  detected: DetectedEntity[],
) {
  const expectedSpans = expected
    .map((entity) => ({
      entity,
      span:
        entity.start !== undefined && entity.end !== undefined
          ? { start: entity.start, end: entity.end }
          : findSpan(prompt, entity.text),
    }))
    .filter((item): item is { entity: ExpectedEntity; span: Span } => item.span !== null);

  const detectedSpans = detected.map((entity) => ({
    entity,
    span: { start: entity.start, end: entity.end },
  }));

  const missed: ExpectedEntity[] = [];
  let matchedExpected = 0;
  for (const item of expectedSpans) {
    const hit = detectedSpans.some((detectedItem) => overlaps(item.span, detectedItem.span));
    if (hit) matchedExpected += 1;
    else missed.push(item.entity);
  }

  const matchedDetected = detectedSpans.filter((detectedItem) =>
    expectedSpans.some((item) => overlaps(item.span, detectedItem.span)),
  );
  const falsePositives = detectedSpans.filter(
    (detectedItem) => !expectedSpans.some((item) => overlaps(item.span, detectedItem.span)),
  );

  const precision =
    detected.length === 0 ? (expected.length === 0 ? 1 : 0) : matchedDetected.length / detected.length;
  const recall = expected.length === 0 ? 1 : matchedExpected / expected.length;
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);

  let exactSpans = 0;
  for (const item of expectedSpans) {
    const hit = detectedSpans.some(
      (detectedItem) =>
        detectedItem.span.start === item.span.start && detectedItem.span.end === item.span.end,
    );
    if (hit) exactSpans += 1;
  }

  return {
    truePositives: matchedExpected,
    matchedDetections: matchedDetected.length,
    detectionCount: detected.length,
    falsePositives: falsePositives.map((item) => item.entity.text),
    missed: missed.map((item) => `${item.type}:${item.text}`),
    precision,
    recall,
    f1,
    exactSpanAccuracy: expected.length === 0 ? 1 : exactSpans / expected.length,
  };
}

export function remainingLeaks(output: string, leaks: string[]): string[] {
  const lower = output.toLowerCase();
  return leaks.filter((leak) => lower.includes(leak.toLowerCase()));
}

export function missingIntent(output: string, intent: string[]): string[] {
  const lower = output.toLowerCase();
  return intent.filter((phrase) => !lower.includes(phrase.toLowerCase()));
}

export function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[index] ?? 0;
}

export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
