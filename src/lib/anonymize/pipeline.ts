import { needsReview, scoreDetections } from "@/lib/anonymize/confidence/score";
import { clearRecognizerCache, detectEntities } from "@/lib/anonymize/detectors/index";
import { normalizeInput } from "@/lib/anonymize/normalize";
import { expandAddressSpans, expandOrganizationSpans } from "@/lib/anonymize/resolution/expand";
import { resolveEntities } from "@/lib/anonymize/resolution/resolver";
import { assessRisk } from "@/lib/anonymize/risk/contextual-risk";
import { explainTransformations, summarize } from "@/lib/anonymize/summary";
import { rewriteThirdPerson } from "@/lib/anonymize/third-person/index";
import { redactValue } from "@/lib/anonymize/operators/redact";
import { citiesInText, transformText } from "@/lib/anonymize/transformers/apply";
import { applyReplacements } from "@/lib/anonymize/transformers/replace";
import { validateOutput } from "@/lib/anonymize/validators/validate-output";
import {
  CATEGORY_BY_TYPE,
  DIRECT_IDENTIFIER_TYPES,
  type AnonymizeOptions,
  type AnonymizeResult,
  type DetectedEntity,
  type PrivacyLevel,
  type RawDetection,
} from "@/lib/anonymize/types";

const resultCache = new Map<string, AnonymizeResult>();

function cacheKey(text: string, options: AnonymizeOptions): string {
  return `${options.privacyLevel}|${options.thirdPerson ? "1" : "0"}|${JSON.stringify(options.overrides ?? {})}|${text}`;
}

function toEntities(detections: RawDetection[]): DetectedEntity[] {
  return detections.map((detection, index) => ({
    id: `ent_${index + 1}`,
    type: detection.type,
    category: CATEGORY_BY_TYPE[detection.type],
    text: detection.text,
    start: detection.start,
    end: detection.end,
    replacement: detection.text,
    action: "preserved",
    confidence: detection.confidence,
    source: detection.source,
    recognizer: detection.recognizer,
    evidence: detection.evidence,
    explanation: detection.explanation,
    recommendedOperator: detection.recommendedOperator,
    riskCategory: detection.riskCategory,
    needsReview: needsReview(detection),
  }));
}

function detectResolved(text: string): DetectedEntity[] {
  const scored = scoreDetections(text, detectEntities(text));
  return toEntities(expandAddressSpans(text, expandOrganizationSpans(text, resolveEntities(scored))));
}

const PLACEHOLDER_SPAN = /\[[A-Z0-9_]+\]/;

function redactResidualIdentifiers(
  text: string,
  preservedTexts: Set<string> = new Set(),
  privacyLevel: PrivacyLevel = "balanced",
): string {
  const remaining = detectResolved(text).filter(
    (entity) =>
      (DIRECT_IDENTIFIER_TYPES.has(entity.type) ||
        (privacyLevel !== "low" &&
          ["address", "neighborhood", "organization", "employer", "hospital"].includes(entity.type))) &&
      entity.confidence >= 0.8 &&
      !PLACEHOLDER_SPAN.test(entity.text) &&
      !/\[[A-Z0-9_]+\]/.test(entity.text) &&
      entity.type !== "date" &&
      entity.type !== "amount" &&
      !preservedTexts.has(entity.text),
  );
  if (remaining.length === 0) return text;

  return applyReplacements(
    text,
    remaining.map((entity) => ({
      ...entity,
      replacement:
        ["organization", "employer", "hospital"].includes(entity.type) ? "[ORGANIZATION]" : redactValue(entity.type),
      action: "removed" as const,
    })),
  ).text;
}

function withLocationSummary(
  original: string,
  entities: DetectedEntity[],
  privacyLevel: PrivacyLevel,
): DetectedEntity[] {
  const summaryEntities = [...entities];
  for (const city of citiesInText(original)) {
    if (
      summaryEntities.some(
        (entity) =>
          (entity.type === "location" || entity.type === "neighborhood") &&
          entity.text.toLowerCase() === city,
      )
    ) {
      continue;
    }
    const start = original.toLowerCase().indexOf(city);
    if (start === -1) continue;
    summaryEntities.push({
      id: `loc_${city}`,
      type: "location",
      category: "location",
      text: original.slice(start, start + city.length),
      start,
      end: start + city.length,
      replacement: privacyLevel === "low" ? original.slice(start, start + city.length) : "a city",
      action: privacyLevel === "low" ? "preserved" : "generalized",
      confidence: 0.88,
      source: "dictionary.city",
    });
  }
  return summaryEntities;
}

export function runPipeline(original: string, options: AnonymizeOptions): AnonymizeResult {
  const key = cacheKey(original, options);
  const cached = resultCache.get(key);
  if (cached) return cached;

  const normalized = normalizeInput(original);
  const detected = detectResolved(normalized.text);
  const transformed = transformText(
    normalized.original,
    detected,
    options.privacyLevel,
    options.overrides ?? {},
  );

  const preservedTexts = new Set(
    transformed.entities.filter((entity) => entity.action === "preserved").map((entity) => entity.text),
  );
  let anonymized = redactResidualIdentifiers(transformed.text, preservedTexts, options.privacyLevel);
  let thirdPerson = false;
  if (options.thirdPerson) {
    const rewritten = rewriteThirdPerson(anonymized);
    anonymized = rewritten.text;
    thirdPerson = rewritten.applied;
  }

  anonymized = redactResidualIdentifiers(anonymized, preservedTexts, options.privacyLevel);

  const summaryEntities = withLocationSummary(original, transformed.entities, options.privacyLevel);
  const remaining = detectResolved(anonymized);
  const result: AnonymizeResult = {
    original,
    anonymized,
    entities: transformed.entities,
    summary: summarize(summaryEntities),
    privacyLevel: options.privacyLevel,
    thirdPerson,
    risk: assessRisk(detected, remaining),
    validation: validateOutput(anonymized, transformed.entities),
    uncertain: transformed.entities.filter((entity) => entity.needsReview),
    explanations: explainTransformations(transformed.entities),
  };

  resultCache.set(key, result);
  if (resultCache.size > 12) {
    const first = resultCache.keys().next().value;
    if (first) resultCache.delete(first);
  }

  return result;
}

export function detectOnlyEntities(original: string): DetectedEntity[] {
  return detectResolved(normalizeInput(original).text);
}

export function clearPipelineCache() {
  resultCache.clear();
  clearRecognizerCache();
}

export async function anonymizePromptAsync(
  original: string,
  options: AnonymizeOptions,
): Promise<AnonymizeResult> {
  if (original.length > 2000) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return runPipeline(original, options);
}
