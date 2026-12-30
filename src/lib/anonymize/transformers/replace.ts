import type { DetectedEntity } from "@/lib/anonymize/types";

export function applyReplacements(
  original: string,
  entities: DetectedEntity[],
): { text: string; entities: DetectedEntity[] } {
  const ordered = [...entities].sort((a, b) => a.start - b.start);
  let cursor = 0;
  let output = "";
  const nextEntities: DetectedEntity[] = [];

  for (const entity of ordered) {
    if (entity.start < cursor || entity.end > original.length || entity.start < 0) {
      continue;
    }
    if (original.slice(entity.start, entity.end) !== entity.text) {
      continue;
    }
    output += original.slice(cursor, entity.start);
    const replacementStart = output.length;
    output += entity.replacement;
    nextEntities.push({
      ...entity,
      start: replacementStart,
      end: replacementStart + entity.replacement.length,
    });
    cursor = entity.end;
  }

  output += original.slice(cursor);
  return { text: output, entities: nextEntities };
}
