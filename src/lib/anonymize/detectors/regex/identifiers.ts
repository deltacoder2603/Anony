import { collectRegex, digitsOnly, nearbyText } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeIdentifiers(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(
    matches,
    text,
    "aadhaar",
    /\b\d{4}\s?\d{4}\s?\d{4}\b/g,
    "regex.aadhaar",
    0.93,
    (value, start) => {
      const digits = digitsOnly(value);
      if (digits.length !== 12 || /^[01]/.test(digits)) return false;
      const grouped = /^\d{4}\s\d{4}\s\d{4}$/.test(value);
      const context = nearbyText(text, start, start + value.length, 36);
      if (/\b(bank|account|a\/c|acct|salary|ifsc)\b/.test(context) && !/\b(aadhaar|aadhar|uidai|uid)\b/.test(context)) {
        return false;
      }
      return grouped || /\b(aadhaar|aadhar|uidai|uid)\b/.test(context);
    },
  );

  collectRegex(
    matches,
    text,
    "pan",
    /\b[A-Z]{5}\d{4}[A-Z]\b/g,
    "regex.pan",
    0.96,
    (_value, start) => {
      const before = text.slice(Math.max(0, start - 2), start);
      const after = text.slice(start + 10, start + 13);
      return !(/^\d{2}$/.test(before) && /^[1-9A-Z]Z[0-9A-Z]$/.test(after));
    },
  );
  collectRegex(matches, text, "ssn", /\b\d{3}-\d{2}-\d{4}\b/g, "regex.ssn", 0.95);
  collectRegex(
    matches,
    text,
    "ip",
    /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g,
    "regex.ip",
    0.94,
  );
  collectRegex(
    matches,
    text,
    "identifier",
    /\b(?:employee|student|roll)\s*id(?:\s+is)?[\s#:.-]*[A-Z0-9-]{4,}\b/gi,
    "regex.identifier",
    0.93,
  );
  collectRegex(
    matches,
    text,
    "identifier",
    /\b(?:id|identifier)[\s#:.-]+[A-Z0-9-]{4,}\b/gi,
    "regex.identifier",
    0.84,
  );
  collectRegex(matches, text, "identifier", /\b[A-Z]{3,}\d{3,}\b/g, "regex.identifier", 0.8);

  for (const match of matches) {
    if (match.type !== "identifier") continue;
    const captured = match.text.match(/[A-Z0-9-]{4,}$/)?.[0];
    if (!captured || captured === match.text) continue;
    const start = match.start + match.text.lastIndexOf(captured);
    match.text = captured;
    match.start = start;
    match.end = start + captured.length;
  }

  return matches;
}
