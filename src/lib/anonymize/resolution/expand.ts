import { CITY_SET, NEIGHBORHOOD_SET } from "@/lib/anonymize/dictionaries";
import { ENTITY_PRIORITY, type RawDetection } from "@/lib/anonymize/types";

const ORG_TYPES = new Set(["organization", "employer", "hospital", "school"]);
const ORG_SUFFIX =
  /^\s*(?:Pvt\.?\s*Ltd\.?|Private Limited|Ltd\.?|Limited|LLP|Inc\.?|Hospitals?|Clinic|Labs|Healthcare|Diagnostics)\b/i;
const ADDRESS_LEFT = /(?:shop|showroom|flat|unit)\s*(?:no\.?|number)?\s*$/i;
const BUILDING_LEFT = /\b(?:tower|block|wing|building)\s+[A-Z0-9]+,?\s*$/i;
const UNIT_LEFT = /\b\d{1,4}[A-Za-z]?,?\s*$/;
const ADDRESS_GAP = /^[\s,]*(?:(?:of|in|at|on|pin|pincode|pin code)\s+(?:the\s+)?)?[\s,]*$/i;

const ADDRESSISH = new Set(["address", "neighborhood", "hostel"]);
const EXTENDABLE = new Set(["address", "neighborhood", "location", "postal_code", "hostel"]);

export function expandAddressSpans(text: string, detections: RawDetection[]): RawDetection[] {
  const sorted = [...detections].sort((a, b) => a.start - b.start);
  const consumed = new Set<number>();
  const expanded: RawDetection[] = [];

  for (let index = 0; index < sorted.length; index += 1) {
    if (consumed.has(index)) continue;
    const current = sorted[index];
    if (!current) continue;
    if (!ADDRESSISH.has(current.type)) {
      expanded.push(current);
      continue;
    }

    let end = current.end;
    let confidence = current.confidence;
    for (let nextIndex = index + 1; nextIndex < sorted.length; nextIndex += 1) {
      const next = sorted[nextIndex];
      if (!next) break;
      const gap = text.slice(end, next.start);
      if (!ADDRESS_GAP.test(gap)) break;
      if (!EXTENDABLE.has(next.type) && !CITY_SET.has(next.text.toLowerCase()) && !NEIGHBORHOOD_SET.has(next.text.toLowerCase())) {
        break;
      }
      end = next.end;
      confidence = Math.max(confidence, next.confidence);
      consumed.add(nextIndex);
    }

    let start = current.start;
    const before = text.slice(0, start);
    const left =
      before.match(ADDRESS_LEFT) ??
      before.match(BUILDING_LEFT) ??
      (current.source.includes("floor") || current.source.includes("room") ? before.match(UNIT_LEFT) : null);
    if (left?.[0]) start -= left[0].length;

    expanded.push({
      ...current,
      type: "address",
      text: text.slice(start, end),
      start,
      end,
      confidence,
      priority: ENTITY_PRIORITY.address,
      source: start === current.start && end === current.end ? current.source : `${current.source}+address.span`,
    });
  }

  return expanded.sort((a, b) => a.start - b.start);
}

function trimSentencePeriod(text: string, detection: RawDetection): RawDetection {
  const rest = text.slice(detection.end);
  if (detection.text.endsWith(".") && (/^\s*$/.test(rest) || /^\s+[A-Z]/.test(rest))) {
    return {
      ...detection,
      text: detection.text.slice(0, -1),
      end: detection.end - 1,
    };
  }
  return detection;
}

export function expandOrganizationSpans(text: string, detections: RawDetection[]): RawDetection[] {
  return detections.map((detection) => {
    if (!ORG_TYPES.has(detection.type)) return detection;
    const suffix = text.slice(detection.end).match(ORG_SUFFIX)?.[0];
    const trailingPeriod =
      !suffix && /\b(?:Ltd|Inc|Pvt)$/i.test(detection.text) && text[detection.end] === "." ? "." : "";
    if (!suffix && !trailingPeriod) {
      return trimSentencePeriod(text, detection);
    }
    let end = detection.end + (suffix?.length ?? 0) + trailingPeriod.length;
    const rest = text.slice(end);
    if (text[end - 1] === "." && (/^\s*$/.test(rest) || /^\s+[A-Z]/.test(rest))) end -= 1;
    return {
      ...detection,
      text: text.slice(detection.start, end),
      end,
      source: `${detection.source}+org.suffix`,
    };
  });
}
