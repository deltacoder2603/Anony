import { nearbyText, pushDetection } from "@/lib/anonymize/detectors/helpers";
import { isTechnicalSpan } from "@/lib/anonymize/recognizers/technical-exclusions";
import type { EntityType, RawDetection } from "@/lib/anonymize/types";

export interface StructuredIdPattern {
  id: string;
  type: Extract<EntityType, "identifier" | "medical_record">;
  pattern: RegExp;
  confidence: number;
  requiresContext?: RegExp;
}

const SUFFIX = "(?:[-/][A-Z0-9]{1,6})?";

export const structuredIdPatterns: StructuredIdPattern[] = [
  {
    id: "employee",
    type: "identifier",
    pattern: new RegExp(`(?<![A-Za-z0-9-])NEX-EMP-\\d{4}-\\d{4}${SUFFIX}\\b`, "g"),
    confidence: 0.94,
  },
  {
    id: "patient",
    type: "medical_record",
    pattern: new RegExp(`(?<![A-Za-z0-9-])HSP-\\d{4}-\\d{5}${SUFFIX}\\b`, "g"),
    confidence: 0.94,
  },
  {
    id: "prescription",
    type: "medical_record",
    pattern: new RegExp(`(?<![A-Za-z0-9-])RX-\\d{4}-\\d{4}${SUFFIX}\\b`, "g"),
    confidence: 0.93,
  },
  {
    id: "security",
    type: "identifier",
    pattern: new RegExp(`(?<![A-Za-z0-9-])SEC-\\d{4}-\\d{5}${SUFFIX}\\b`, "g"),
    confidence: 0.93,
  },
  {
    id: "payment",
    type: "identifier",
    pattern: new RegExp(`(?<![A-Za-z0-9-])PAY-\\d{4}-\\d{6}${SUFFIX}\\b`, "g"),
    confidence: 0.93,
  },
  {
    id: "invoice",
    type: "identifier",
    pattern: new RegExp(`(?<![A-Za-z0-9-])INV-\\d{4}-\\d{5}${SUFFIX}\\b`, "g"),
    confidence: 0.9,
    requiresContext: /\b(invoice|bill|billing|payment|receipt)\b/i,
  },
  {
    id: "legal",
    type: "identifier",
    pattern: new RegExp(`(?<![A-Za-z0-9-])(?:CIV|CRL|WP|SLP|FAO)-\\d{4}-\\d{4,8}${SUFFIX}\\b`, "g"),
    confidence: 0.93,
  },
  {
    id: "tax",
    type: "identifier",
    pattern: new RegExp(`(?<![A-Za-z0-9-])(?:ITR|AIS|TDS)-\\d{4}-\\d{4,8}${SUFFIX}\\b`, "g"),
    confidence: 0.93,
  },
  {
    id: "audit",
    type: "identifier",
    pattern: new RegExp(`(?<![A-Za-z0-9-])AUD-\\d{4}-\\d{3,8}${SUFFIX}\\b`, "g"),
    confidence: 0.92,
  },
  {
    id: "insurance-policy",
    type: "identifier",
    pattern: new RegExp(`(?<![A-Za-z0-9-])POL-\\d{4}-\\d{4,8}${SUFFIX}\\b`, "g"),
    confidence: 0.92,
  },
  {
    id: "insurance-claim",
    type: "identifier",
    pattern: new RegExp(`(?<![A-Za-z0-9-])CLM-\\d{4}-\\d{4,8}${SUFFIX}\\b`, "g"),
    confidence: 0.92,
  },
];

const CONTEXTUAL_ID = new RegExp(
  `(?<![A-Za-z0-9-])[A-Z]{2,8}(?:-[A-Z]{2,8})?-\\d{4}-\\d{3,8}${SUFFIX}\\b`,
  "g",
);
const CONTEXTUAL_EVIDENCE =
  /\b(employee(?:\s+id)?|payroll|patient|prescription|security(?:\s+ticket)?|ticket|payment(?:\s+reference)?|registration|legal|case|court|filing|tax|assessment|audit|vendor|invoice|transaction|complaint|insurance|policy|claim|enrollment|enrolment|confidential|internal(?:\s+reference)?)\b/i;
const MEDICAL_PREFIX = /^(?:APH|CLN|MED|UHID|MRN|APT|PAT|HOSP|HSP|RX)[-/]/i;
const CLOUD_INVOICE = /^[A-Z]{2,6}-INV[-/]/i;
const MEDICAL_CONTEXT = /\b(patient|prescription|medical|hospital(?:\s+registration)?|clinic|uhid|mrn)\b/i;
const NON_MEDICAL_CONTEXT =
  /\b(legal|case|court|filing|tax|assessment|itr|audit|insurance|policy|claim|vendor|invoice|payment|complaint|employee|payroll)\b/i;

export function addStructuredIdPattern(pattern: StructuredIdPattern) {
  structuredIdPatterns.push(pattern);
}

function accept(text: string, value: string, start: number, context?: RegExp): boolean {
  if (isTechnicalSpan(text, start, start + value.length, "identifier")) return false;
  if (!context) return true;
  return context.test(nearbyText(text, start, start + value.length, 48));
}

function classifyContextual(text: string, value: string, start: number): EntityType {
  if (MEDICAL_PREFIX.test(value)) return "medical_record";
  const context = nearbyText(text, start, start + value.length, 36);
  if (NON_MEDICAL_CONTEXT.test(context)) return "identifier";
  if (MEDICAL_CONTEXT.test(context)) return "medical_record";
  return "identifier";
}

export function recognizeStructuredIds(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  for (const item of structuredIdPatterns) {
    const regex = new RegExp(item.pattern.source, item.pattern.flags.includes("g") ? item.pattern.flags : `${item.pattern.flags}g`);
    for (const match of text.matchAll(regex)) {
      const value = match[0];
      const start = match.index ?? 0;
      if (!accept(text, value, start, item.requiresContext)) continue;
      pushDetection(matches, item.type, value, start, `structured.${item.id}`, item.confidence);
      const added = matches[matches.length - 1];
      if (added) added.priority = 88;
    }
  }

  for (const match of text.matchAll(CONTEXTUAL_ID)) {
    const value = match[0];
    const start = match.index ?? 0;
    if (matches.some((item) => item.start === start && item.end === start + value.length)) continue;
    if (CLOUD_INVOICE.test(value)) continue;
    if (!accept(text, value, start, CONTEXTUAL_EVIDENCE)) continue;
    pushDetection(matches, classifyContextual(text, value, start), value, start, "structured.contextual", 0.86);
    const added = matches[matches.length - 1];
    if (added) added.priority = 88;
  }

  return matches;
}
