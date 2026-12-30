import {
  collectRegex,
  digitsOnly,
  nearbyText,
} from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

const EMAIL = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const URL = /\bhttps?:\/\/[^\s/$.?#].[^\s]*\b/gi;
const HANDLE = /(^|[\s(])(@[A-Za-z0-9_]{2,30})\b/g;

const PHONE_PATTERNS = [
  /\+91[\s-]?[6-9]\d{4}[\s-]?\d{5}\b/g,
  /\+91[\s-]?[6-9]\d{9}\b/g,
  /\b[6-9]\d{4}[\s-]\d{5}\b/g,
  /\b[6-9]\d{9}\b/g,
  /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-])\d{3,4}[\s.-]\d{4}\b/g,
  /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{2,4}\)?[\s-]?)?\d{3,4}[\s-]?\d{4}\b/g,
];

const ADDRESS =
  /\b\d{1,5}[A-Za-z]?,?\s+[A-Z0-9][A-Za-z0-9.'-]*(?:\s+[A-Z0-9][A-Za-z0-9.'-]*){0,5}\s(?:Street|St|Road|Rd|Avenue|Ave|Lane|Ln|Boulevard|Blvd|Drive|Dr|Nagar|Colony|Marg|Chowk)\b(?:,\s*[A-Z][a-z]+)?/g;

function validPhone(value: string): boolean {
  const digits = digitsOnly(value);
  if (digits.length < 10 || digits.length > 13) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  if (digits.length === 12 && !digits.startsWith("91")) return false;
  return true;
}

export function recognizeContact(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(matches, text, "email", EMAIL, "regex.email", 0.97);
  collectRegex(matches, text, "url", URL, "regex.url", 0.9);
  collectRegex(matches, text, "handle", HANDLE, "regex.handle", 0.86);

  for (const pattern of PHONE_PATTERNS) {
    collectRegex(matches, text, "phone", pattern, "regex.phone", 0.92, validPhone);
  }

  collectRegex(matches, text, "address", ADDRESS, "regex.address", 0.88);

  collectRegex(
    matches,
    text,
    "postal_code",
    /\b[1-9]\d{5}\b/g,
    "regex.postal_code",
    0.7,
    (value, start) => {
      const context = nearbyText(text, start, start + value.length, 36);
      return /\b(pin|pincode|pin code|postal|zip|postcode)\b/.test(context);
    },
  );

  for (const match of [...matches]) {
    if (match.type !== "handle") continue;
    const handle = match.text.trim();
    const start = match.start + match.text.indexOf(handle);
    match.text = handle;
    match.start = start;
    match.end = start + handle.length;
  }

  // URLs are common and not always personal. Keep them, but lower confidence
  // unless the surrounding text suggests an account or profile.
  for (const match of matches) {
    if (match.type !== "url") continue;
    const context = nearbyText(text, match.start, match.end);
    if (/\b(profile|account|linkedin|github|portfolio|my site|website)\b/.test(context)) {
      match.confidence = 0.9;
    } else {
      match.confidence = 0.62;
    }
  }

  return matches;
}
