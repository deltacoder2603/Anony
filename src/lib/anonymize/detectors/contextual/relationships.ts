import { collectRegex } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeRelationships(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(matches, text, "age", /\b(?:[1-9]\d?)\s*(?:years?\s*old|yo|y\/o)\b/gi, "regex.age", 0.9);
  collectRegex(matches, text, "age", /\b(?:[1-9]\d?)-year-old\b/gi, "regex.age", 0.92);
  collectRegex(
    matches,
    text,
    "dob",
    /\b(?:dob|date of birth|born on|birthday)\b[:\s-]*((?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?)/gi,
    "regex.dob",
    0.9,
  );
  collectRegex(
    matches,
    text,
    "date",
    /\b(?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?:\s+\d{4})?)\b/g,
    "regex.date",
    0.8,
  );
  collectRegex(
    matches,
    text,
    "relationship",
    /\bmy (?:wife|husband|girlfriend|boyfriend|partner|fiancee|fiancée|mother|father|mom|dad|brother|sister|son|daughter|manager|boss|colleague)\b/gi,
    "contextual.relationship",
    0.88,
  );
  collectRegex(
    matches,
    text,
    "gender",
    /\b(?:i am|i'm)\s+(?:a\s+)?(male|female|man|woman|non-binary|nonbinary)\b/gi,
    "contextual.gender",
    0.8,
  );
  collectRegex(
    matches,
    text,
    "event",
    /\b(?:diagnosed with|laid off|fired from|got married|had a (?:fight|miscarriage|surgery)|filed for divorce)\b/gi,
    "contextual.event",
    0.74,
  );

  return matches.map((match) => {
    if (match.type === "dob") {
      const captured = match.text.replace(/^(?:dob|date of birth|born on|birthday)\b[:\s-]*/i, "");
      const start = match.start + match.text.length - captured.length;
      return { ...match, text: captured, start, end: start + captured.length };
    }
    if (match.type === "gender") {
      const captured = match.text.replace(/^(?:i am|i'm)\s+(?:a\s+)?/i, "");
      const start = match.start + match.text.length - captured.length;
      return { ...match, text: captured, start, end: start + captured.length };
    }
    return match;
  });
}
