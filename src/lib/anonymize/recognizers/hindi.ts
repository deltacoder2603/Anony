import { FIRST_NAME_SET, LAST_NAME_SET } from "@/lib/anonymize/dictionaries";
import { collectRegex, pushDetection } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeHindi(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  const namePatterns = [
    /\b(?:mera naam|mere naam|my name)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)/gi,
    /\b(?:father|mother|papa|mummy)\s+ka naam\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)/gi,
    /\b(?:naam)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)\s+hai\b/gi,
  ];

  for (const pattern of namePatterns) {
    for (const match of text.matchAll(pattern)) {
      const value = match[1];
      if (!value) continue;
      const parts = value.split(/\s+/);
      const first = parts[0]?.toLowerCase() ?? "";
      const last = parts[1]?.toLowerCase();
      const looksLikeName =
        FIRST_NAME_SET.has(first) ||
        Boolean(last && LAST_NAME_SET.has(last)) ||
        /^[A-Z]/.test(parts[0] ?? "");
      if (!looksLikeName) continue;
      const start = (match.index ?? 0) + match[0].lastIndexOf(value);
      pushDetection(matches, "name", value, start, "hindi.name", 0.9);
    }
  }

  collectRegex(
    matches,
    text,
    "phone",
    /\b(?:mera |mere )?(?:mobile|phone|number)\s*(?:number)?\s*(?:hai|:)?\s*(\+91[\s-]?)?[6-9]\d{9}\b/gi,
    "hindi.phone",
    0.9,
  );

  for (const match of [...matches]) {
    if (match.source !== "hindi.phone") continue;
    const digits = match.text.match(/(?:\+91[\s-]?)?[6-9]\d{9}/)?.[0];
    if (!digits) continue;
    const start = match.start + match.text.lastIndexOf(digits);
    match.text = digits;
    match.start = start;
    match.end = start + digits.length;
  }

  collectRegex(
    matches,
    text,
    "bank_account",
    /\b(?:mera |mere )?bank account(?: number)?\s*(?:hai|:)?\s*\d{9,18}\b/gi,
    "hindi.bank_account",
    0.9,
  );

  for (const match of [...matches]) {
    if (match.source !== "hindi.bank_account") continue;
    const digits = match.text.match(/\d{9,18}/)?.[0];
    if (!digits) continue;
    const start = match.start + match.text.lastIndexOf(digits);
    match.text = digits;
    match.start = start;
    match.end = start + digits.length;
  }

  // Capitalized tokens after Hindi residence phrases, if they look like names.
  const residence = /\bmain\s+([A-Z][a-z]+)\s+mein\b/gi;
  for (const match of text.matchAll(residence)) {
    const value = match[1];
    if (!value) continue;
    const lower = value.toLowerCase();
    if (FIRST_NAME_SET.has(lower) || LAST_NAME_SET.has(lower)) continue;
    const start = (match.index ?? 0) + match[0].indexOf(value);
    pushDetection(matches, "location", value, start, "hindi.location", 0.7);
  }

  return matches;
}
