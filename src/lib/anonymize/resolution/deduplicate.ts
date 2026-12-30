import type { RawDetection } from "@/lib/anonymize/types";

function key(detection: RawDetection): string {
  return `${detection.start}:${detection.end}:${detection.type}:${detection.text.toLowerCase()}`;
}

export function deduplicateDetections(detections: RawDetection[]): RawDetection[] {
  const best = new Map<string, RawDetection>();

  for (const detection of detections) {
    const id = key(detection);
    const existing = best.get(id);
    if (!existing) {
      best.set(id, detection);
      continue;
    }
    if (
      detection.confidence > existing.confidence ||
      (detection.confidence === existing.confidence && detection.priority > existing.priority)
    ) {
      best.set(id, {
        ...detection,
        source: `${existing.source}+${detection.source}`,
        confidence: Math.min(0.99, Math.max(existing.confidence, detection.confidence) + 0.04),
      });
    } else {
      best.set(id, {
        ...existing,
        source: existing.source.includes(detection.source)
          ? existing.source
          : `${existing.source}+${detection.source}`,
        confidence: Math.min(0.99, existing.confidence + 0.04),
      });
    }
  }

  return [...best.values()];
}
