import { recognizeEducation } from "@/lib/anonymize/detectors/contextual/education";
import { recognizeEmployment } from "@/lib/anonymize/detectors/contextual/employment";
import { recognizeRelationships } from "@/lib/anonymize/detectors/contextual/relationships";
import { recognizeLocations } from "@/lib/anonymize/detectors/dictionaries/locations";
import { recognizeNames } from "@/lib/anonymize/detectors/dictionaries/names";
import { recognizeOrganizations } from "@/lib/anonymize/detectors/dictionaries/organizations";
import { recognizeContact } from "@/lib/anonymize/detectors/regex/contact";
import { recognizeFinancial } from "@/lib/anonymize/detectors/regex/financial";
import { recognizeIdentifiers } from "@/lib/anonymize/detectors/regex/identifiers";
import type { RawDetection } from "@/lib/anonymize/types";

const recognizerCache = new Map<string, RawDetection[]>();

export function runRecognizers(text: string): RawDetection[] {
  const cached = recognizerCache.get(text);
  if (cached) return cached.map((item) => ({ ...item }));

  const detections = [
    ...recognizeContact(text),
    ...recognizeFinancial(text),
    ...recognizeIdentifiers(text),
    ...recognizeLocations(text),
    ...recognizeOrganizations(text),
    ...recognizeNames(text),
    ...recognizeEducation(text),
    ...recognizeEmployment(text),
    ...recognizeRelationships(text),
  ];

  recognizerCache.set(text, detections);
  if (recognizerCache.size > 16) {
    const first = recognizerCache.keys().next().value;
    if (first) recognizerCache.delete(first);
  }

  return detections.map((item) => ({ ...item }));
}

export function clearRecognizerCache() {
  recognizerCache.clear();
}

export function detectEntities(text: string): RawDetection[] {
  return runRecognizers(text);
}
