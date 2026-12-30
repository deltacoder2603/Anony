import {
  CITY_SET,
  COMMON_WORD_NAMES,
  FIRST_NAME_SET,
  LAST_NAME_SET,
  ORGANIZATION_SET,
  SCHOOL_SET,
  STOP_WORDS,
} from "@/lib/anonymize/dictionaries";
import { nearbyText, pushDetection } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

const LOCATION_NAME_TAILS = new Set([
  "park",
  "road",
  "street",
  "nagar",
  "residency",
  "tower",
  "office",
  "building",
  "floor",
  "room",
  "suite",
  "market",
  "hub",
  "lane",
  "marg",
  "colony",
]);

const ORG_NAME_TAILS = new Set([
  "diagnostics",
  "clinic",
  "labs",
  "lab",
  "healthcare",
  "hospital",
  "limited",
  "ltd",
  "pvt",
  "private",
  "llp",
  "inc",
  "technologies",
  "solutions",
  "systems",
]);

function nameConfidence(first: string, last: string | undefined, text: string, start: number, end: number): number {
  const context = nearbyText(text, start, end, 24);
  const contextual = /\b(my name is|i am|i'm|call me|manager|supervisor|reporting|girlfriend|boyfriend|named|father|mother|sister|brother|mr|mrs|ms|dr)\b/.test(
    context,
  );
  if (COMMON_WORD_NAMES.has(first) && !contextual) return 0.48;
  if (last && (FIRST_NAME_SET.has(first) || LAST_NAME_SET.has(last))) return contextual ? 0.94 : 0.86;
  if (FIRST_NAME_SET.has(first)) return contextual ? 0.9 : 0.8;
  return contextual ? 0.72 : 0.5;
}

export function recognizeNames(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  const patterns = [
    /\b(?:my name is|i am|i'm|this is|call me)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
    /\b(?:[Mm]r|[Mm]rs|[Mm]s|[Mm]iss|[Dd]r|[Pp]rof)\.?\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
    /\b(?:named|called)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
    /\b(?:[Rr]eports to|[Rr]eporting to)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
    /\b(?:(?:[Mm]y|[Oo]ur)\s+)?(?:[Rr]eporting\s+)?(?:[Mm]anager|[Ss]upervisor|[Bb]oss|[Ll]ead)\s+(?:is\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
    /\b(?:[Ee]scalate(?:\s+this)?\s+to(?:\s+[Mm]y)?(?:\s+[Ss]upervisor|\s+[Mm]anager)?)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
    /\b(?:[Mm]y|[Oo]ur)\s+(?:[Ff]ather|[Mm]other|[Ss]ister|[Bb]rother|[Ww]ife|[Hh]usband|[Ss]on|[Dd]aughter|[Mm]om|[Dd]ad)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
  ];

  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      const value = match[1];
      if (!value) continue;
      const start = (match.index ?? 0) + match[0].lastIndexOf(value);
      const first = value.split(/\s+/)[0]?.toLowerCase() ?? "";
      if (STOP_WORDS.has(first)) continue;
      pushDetection(matches, "name", value, start, "pattern.name", 0.93);
    }
  }

  const tokens = [...text.matchAll(/\b[A-Z][a-z]{1,20}\b/g)].map((match) => ({
    text: match[0],
    start: match.index ?? 0,
    end: (match.index ?? 0) + match[0].length,
  }));

  for (let index = 0; index < tokens.length; index += 1) {
    const first = tokens[index];
    if (!first) continue;
    const firstLower = first.text.toLowerCase();
    if (STOP_WORDS.has(firstLower)) continue;
    if (CITY_SET.has(firstLower) || SCHOOL_SET.has(firstLower) || ORGANIZATION_SET.has(firstLower)) {
      continue;
    }

    const next = tokens[index + 1];
    const paired = Boolean(next && text.slice(first.end, next.start).trim() === "");
    if (paired && next) {
      const lastLower = next.text.toLowerCase();
      if (ORG_NAME_TAILS.has(lastLower) || LOCATION_NAME_TAILS.has(lastLower)) {
        continue;
      }
      if (FIRST_NAME_SET.has(firstLower) || LAST_NAME_SET.has(lastLower)) {
        const value = `${first.text} ${next.text}`;
        pushDetection(
          matches,
          "name",
          value,
          first.start,
          "dictionary.name",
          nameConfidence(firstLower, lastLower, text, first.start, next.end),
        );
        index += 1;
        continue;
      }
    }

    if (FIRST_NAME_SET.has(firstLower)) {
      pushDetection(
        matches,
        "name",
        first.text,
        first.start,
        "dictionary.name",
        nameConfidence(firstLower, undefined, text, first.start, first.end),
      );
    }
  }

  return matches;
}
