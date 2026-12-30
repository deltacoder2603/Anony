import { needsReview, scoreDetections } from "@/lib/anonymize/confidence/score";
import { detectEntities } from "@/lib/anonymize/detectors";
import { clearRecognizerCache } from "@/lib/anonymize/detectors/index";
import { normalizeInput } from "@/lib/anonymize/normalize";
import { resolveEntities } from "@/lib/anonymize/resolution/resolver";
import { assessRisk } from "@/lib/anonymize/risk/contextual-risk";
import { explainTransformations, summarize } from "@/lib/anonymize/summary";
import { rewriteThirdPerson } from "@/lib/anonymize/third-person/index";
import { citiesInText, transformText } from "@/lib/anonymize/transformers/apply";
import { validateOutput } from "@/lib/anonymize/validators/validate-output";
import {
  CATEGORY_BY_TYPE,
  type AnonymizeOptions,
  type AnonymizeResult,
  type DetectedEntity,
  type PrivacyLevel,
  type RawDetection,
} from "@/lib/anonymize/types";

const resultCache = new Map<string, AnonymizeResult>();

function cacheKey(text: string, options: AnonymizeOptions): string {
  return `${options.privacyLevel}|${options.thirdPerson ? "1" : "0"}|${text}`;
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
    needsReview: needsReview(detection),
  }));
}

function detectResolved(text: string): DetectedEntity[] {
  const scored = scoreDetections(text, detectEntities(text));
  return toEntities(resolveEntities(scored));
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
      reason:
        privacyLevel === "low"
          ? "Contextual detail kept under Low privacy."
          : "Specific location generalized under the selected privacy policy.",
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
  const transformed = transformText(normalized.original, detected, options.privacyLevel);

  let anonymized = transformed.text;
  let thirdPerson = false;
  if (options.thirdPerson) {
    const rewritten = rewriteThirdPerson(anonymized);
    anonymized = rewritten.text;
    thirdPerson = rewritten.applied;
  }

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
