import { collectRegex, digitsOnly } from "@/lib/anonymize/detectors/helpers";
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
    (value) => {
      const digits = digitsOnly(value);
      return digits.length === 12 && !/^[01]/.test(digits);
    },
  );

  collectRegex(matches, text, "pan", /\b[A-Z]{5}\d{4}[A-Z]\b/g, "regex.pan", 0.96);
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

  return matches;
}
