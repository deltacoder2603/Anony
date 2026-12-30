import { collectRegex, digitsOnly, nearbyText } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function verhoeffValid(digits: string): boolean {
  let checksum = 0;
  const reversed = digits.split("").reverse();
  for (let i = 0; i < reversed.length; i += 1) {
    checksum = VERHOEFF_D[checksum][VERHOEFF_P[i % 8][Number(reversed[i])]];
  }
  return checksum === 0;
}

const GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function gstinChecksumValid(gstin: string): boolean {
  if (gstin.length !== 15) return false;
  let factor = 1;
  let sum = 0;
  for (let i = 0; i < 14; i += 1) {
    const code = GSTIN_CHARS.indexOf(gstin[i] ?? "");
    if (code < 0) return false;
    let digit = factor * code;
    factor = factor === 1 ? 2 : 1;
    digit = Math.floor(digit / 36) + (digit % 36);
    sum += digit;
  }
  const check = (36 - (sum % 36)) % 36;
  return GSTIN_CHARS[check] === gstin[14];
}

export function recognizeIndianIdentifiers(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(
    matches,
    text,
    "aadhaar",
    /\b\d{4}\s?\d{4}\s?\d{4}\b/g,
    "india.aadhaar",
    0.9,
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

  for (const match of matches) {
    if (match.type !== "aadhaar") continue;
    const digits = digitsOnly(match.text);
    const context = nearbyText(text, match.start, match.end, 28);
    if (verhoeffValid(digits)) match.confidence = 0.97;
    else if (/\b(aadhaar|aadhar|uidai)\b/.test(context)) match.confidence = 0.86;
    else match.confidence = 0.72;
  }

  collectRegex(
    matches,
    text,
    "passport",
    /\b[A-Z][1-9]\d{6}\b/g,
    "india.passport",
    0.78,
    (value, start) => /\b(passport|passport no|passport number)\b/.test(nearbyText(text, start, start + value.length, 32)),
  );

  collectRegex(
    matches,
    text,
    "voter_id",
    /\b[A-Z]{3}\d{7}\b/g,
    "india.voter_id",
    0.8,
    (value, start) => /\b(voter|epic|election)\b/.test(nearbyText(text, start, start + value.length, 28)),
  );

  collectRegex(
    matches,
    text,
    "voter_id",
    /\b[A-Z]{2}\/\d{1,3}\/\d{1,3}\/\d{6,7}\b/g,
    "india.voter_id.legacy",
    0.9,
  );

  collectRegex(
    matches,
    text,
    "gstin",
    /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/g,
    "india.gstin",
    0.94,
    (value) => /^(0[1-9]|[1-2]\d|3[0-8]|97|99)[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value),
  );

  for (const match of matches) {
    if (match.type !== "gstin") continue;
    // Format and checksum only raise review confidence. They do not verify a real registration.
    if (gstinChecksumValid(match.text)) match.confidence = 0.97;
  }

  collectRegex(
    matches,
    text,
    "driving_licence",
    /\b[A-Z]{2}\d{2}\s?\d{4}\s?\d{7}\b/g,
    "india.driving_licence",
    0.84,
    (value, start) =>
      /\b(driving|licence|license|dl)\b/.test(nearbyText(text, start, start + value.length, 32)),
  );

  collectRegex(
    matches,
    text,
    "identifier",
    /\b[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}\b/g,
    "india.cin",
    0.95,
  );

  collectRegex(
    matches,
    text,
    "identifier",
    /\b(?:[Ee]nrollment|[Ee]nrolment|[Rr]egistration|[Rr]oll)\s*(?:[Nn]o\.?|[Nn]umber|[Ii][Dd])?(?:\s+is)?[\s#:.-]*[A-Z0-9/-]*\d[A-Z0-9/-]{2,}\b/g,
    "india.enrollment",
    0.88,
  );

  for (const match of matches) {
    if (match.source !== "india.enrollment") continue;
    const captured = match.text.match(/[A-Z0-9/-]*\d[A-Z0-9/-]{2,}$/)?.[0];
    if (!captured) continue;
    const start = match.start + match.text.lastIndexOf(captured);
    match.text = captured;
    match.start = start;
    match.end = start + captured.length;
  }

  return matches;
}
