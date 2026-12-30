import type { DetectedEntity } from "@/lib/anonymize/types";

export interface TextSegment {
  text: string;
  kind: "plain" | "sensitive" | "generalized";
  entityId?: string;
}

export function segmentOriginal(text: string, entities: DetectedEntity[]): TextSegment[] {
  if (!entities.length) return [{ text, kind: "plain" }];

  const segments: TextSegment[] = [];
  let cursor = 0;
  const ordered = [...entities].sort((a, b) => a.start - b.start);

  for (const entity of ordered) {
    if (entity.start > cursor) {
      segments.push({ text: text.slice(cursor, entity.start), kind: "plain" });
    }
    segments.push({
      text: text.slice(entity.start, entity.end),
      kind: "sensitive",
      entityId: entity.id,
    });
    cursor = entity.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), kind: "plain" });
  }

  return segments.filter((segment) => segment.text.length > 0);
}

export function segmentAnonymized(text: string, entities: DetectedEntity[]): TextSegment[] {
  const replacements = entities
    .filter((entity) => entity.action !== "preserved" && entity.replacement)
    .map((entity) => entity.replacement)
    .filter((value, index, list) => list.indexOf(value) === index)
    .sort((a, b) => b.length - a.length);

  if (!replacements.length) return [{ text, kind: "plain" }];

  const segments: TextSegment[] = [];
  let remaining = text;

  while (remaining.length) {
    let earliest = -1;
    let matched = "";

    for (const replacement of replacements) {
      const index = remaining.indexOf(replacement);
      if (index !== -1 && (earliest === -1 || index < earliest)) {
        earliest = index;
        matched = replacement;
      }
    }

    if (earliest === -1) {
      segments.push({ text: remaining, kind: "plain" });
      break;
    }

    if (earliest > 0) {
      segments.push({ text: remaining.slice(0, earliest), kind: "plain" });
    }
    segments.push({ text: matched, kind: "generalized" });
    remaining = remaining.slice(earliest + matched.length);
  }

  return segments;
}
