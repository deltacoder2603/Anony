import { deduplicateDetections } from "@/lib/anonymize/resolution/deduplicate";
import { spanLength, spansOverlap } from "@/lib/anonymize/resolution/overlaps";
import type { RawDetection } from "@/lib/anonymize/types";

function compareCandidates(a: RawDetection, b: RawDetection): number {
  if (b.priority !== a.priority) return b.priority - a.priority;
  if (b.confidence !== a.confidence) return b.confidence - a.confidence;
  if (spanLength(b) !== spanLength(a)) return spanLength(b) - spanLength(a);
  return a.start - b.start;
}

export function resolveEntities(detections: RawDetection[]): RawDetection[] {
  const unique = deduplicateDetections(detections).sort(compareCandidates);
  const chosen: RawDetection[] = [];

  for (const candidate of unique) {
    if (candidate.end <= candidate.start || candidate.start < 0) continue;
    if (chosen.some((existing) => spansOverlap(existing, candidate))) continue;
    chosen.push(candidate);
  }

  return chosen.sort((a, b) => a.start - b.start);
}
