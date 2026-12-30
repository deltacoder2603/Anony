import { nearbyText } from "@/lib/anonymize/detectors/helpers";
import type { ConfidenceBand, RawDetection } from "@/lib/anonymize/types";

export function confidenceBand(score: number): ConfidenceBand {
  if (score >= 0.8) return "high";
  if (score >= 0.55) return "medium";
  return "low";
}

export function scoreDetections(text: string, detections: RawDetection[]): RawDetection[] {
  return detections.map((detection) => {
    let confidence = detection.confidence;
    const context = nearbyText(text, detection.start, detection.end);
    const agreements = detections.filter(
      (other) =>
        other !== detection &&
        other.start === detection.start &&
        other.end === detection.end &&
        other.type === detection.type,
    ).length;

    if (agreements > 0) confidence += 0.06;
    if (
      detection.type === "name" &&
      /\b(my name is|i am|i'm|call me|manager|girlfriend|boyfriend|named)\b/.test(context)
    ) {
      confidence += 0.05;
    }
    if (detection.type === "phone" && /\b(phone|mobile|call|reach|contact|whatsapp)\b/.test(context)) {
      confidence += 0.04;
    }
    if (detection.type === "location" && /\b(in|at|from|live|based|city)\b/.test(context)) {
      confidence += 0.03;
    }

    return {
      ...detection,
      confidence: Math.max(0, Math.min(0.99, Number(confidence.toFixed(3)))),
    };
  });
}

export function needsReview(detection: RawDetection): boolean {
  return confidenceBand(detection.confidence) === "low";
}
