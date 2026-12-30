import { collectRegex, nearbyText } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

const DIAGNOSES = [
  "diabetes",
  "hypertension",
  "asthma",
  "cancer",
  "depression",
  "anxiety",
  "covid",
  "tuberculosis",
  "migraine",
  "epilepsy",
];

const MEDICATIONS = [
  "metformin",
  "insulin",
  "atorvastatin",
  "amlodipine",
  "paracetamol",
  "ibuprofen",
  "azithromycin",
  "levothyroxine",
];

export function recognizeMedical(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(
    matches,
    text,
    "medical_record",
    /\b(?:[Pp]atient(?:\s+[Rr]egistration)?|[Mm]edical [Rr]ecord|MRN|UHID|[Hh]ospital [Ii][Dd])\s*(?:[Nn]o\.?|[Nn]umber|[Ii][Dd])?(?:\s+is)?[\s#:.-]*[A-Z0-9/-]*\d[A-Z0-9/-]{2,}\b/g,
    "medical.record",
    0.9,
  );

  collectRegex(
    matches,
    text,
    "medical_record",
    /(?<![A-Z0-9]-)\b(?:APH|CLN|MED|UHID|MRN|APT|PAT|HOSP|HSP|RX)[-/]\d{4}[-/]\d{3,6}(?:[-/][A-Z0-9]{1,6})?\b/g,
    "medical.healthcare_id",
    0.93,
  );

  collectRegex(
    matches,
    text,
    "medical_record",
    /(?<![A-Z0-9]-)\b(?:MED|INV|UHID|MRN)[-/][A-Z0-9]{2,}(?:[-/][A-Z0-9]{2,})+\b/g,
    "medical.invoice",
    0.9,
    (value, start) => {
      if (/^(MED|UHID|MRN)/i.test(value)) return true;
      const context = nearbyText(text, start, start + value.length, 40);
      return /\b(patient|medical|hospital|clinic|appointment|registration|uhid|mrn)\b/.test(context);
    },
  );

  collectRegex(
    matches,
    text,
    "medical_record",
    /\b[A-Z]{2,6}-INV[-/]\d{4}[-/]\d{3,6}\b/g,
    "medical.prefixed_invoice",
    0.88,
    (_value, start) =>
      /\b(patient|medical|hospital|clinic|appointment|registration)\b/.test(
        nearbyText(text, start, start + _value.length, 40),
      ),
  );

  collectRegex(
    matches,
    text,
    "name",
    /\b(?:dr|doctor)\.?\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
    "medical.doctor",
    0.86,
  );

  for (const match of [...matches]) {
    if (match.source !== "medical.doctor") continue;
    const captured = match.text.replace(/^(?:dr|doctor)\.?\s+/i, "");
    const start = match.start + match.text.length - captured.length;
    match.text = captured;
    match.start = start;
    match.end = start + captured.length;
  }

  for (const diagnosis of DIAGNOSES) {
    collectRegex(
      matches,
      text,
      "diagnosis",
      new RegExp(`\\b${diagnosis}\\b`, "gi"),
      "medical.diagnosis",
      0.8,
      (value, start) =>
        /\b(diagnosed|diagnosis|suffering|patient|history of)\b/.test(
          nearbyText(text, start, start + value.length, 36),
        ),
    );
  }

  for (const medication of MEDICATIONS) {
    collectRegex(
      matches,
      text,
      "medication",
      new RegExp(`\\b${medication}\\b`, "gi"),
      "medical.medication",
      0.8,
      (value, start) =>
        /\b(prescribed|medication|medicine|taking|dose|tablet)\b/.test(
          nearbyText(text, start, start + value.length, 36),
        ),
    );
  }

  collectRegex(
    matches,
    text,
    "date",
    /\b(?:appointment|follow[- ]up)\b[^.\n]{0,24}\b(?:on|at)\s+((?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2})/gi,
    "medical.appointment",
    0.76,
  );

  for (const match of matches) {
    if (match.type !== "medical_record") continue;
    const captured = match.text.match(/[A-Z0-9/-]*\d[A-Z0-9/-]{2,}$/)?.[0];
    if (!captured) continue;
    const start = match.start + match.text.lastIndexOf(captured);
    match.text = captured;
    match.start = start;
    match.end = start + captured.length;
  }

  return matches.map((match) => {
    if (match.source !== "medical.appointment") return match;
    const captured = match.text.replace(/^.*\b(?:on|at)\s+/i, "");
    const start = match.start + match.text.length - captured.length;
    return { ...match, text: captured, start, end: start + captured.length };
  });
}
