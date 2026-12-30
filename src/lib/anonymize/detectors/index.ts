import { getDefaultRegistry } from "@/lib/anonymize/core/registry";
import { toRawDetection } from "@/lib/anonymize/recognizers/base";
import type { RawDetection } from "@/lib/anonymize/types";

const recognizerCache = new Map<string, RawDetection[]>();

export function runRecognizers(text: string): RawDetection[] {
  const cached = recognizerCache.get(text);
  if (cached) return cached.map((item) => ({ ...item }));

  const detections = getDefaultRegistry().analyze(text).map(toRawDetection);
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
