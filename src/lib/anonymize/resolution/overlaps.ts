import type { RawDetection } from "@/lib/anonymize/types";

export function spansOverlap(a: RawDetection, b: RawDetection): boolean {
  return a.start < b.end && a.end > b.start;
}

export function spanLength(detection: RawDetection): number {
  return detection.end - detection.start;
}
