import { ORGANIZATION_SET } from "@/lib/anonymize/dictionaries";
import { detectEntities } from "@/lib/anonymize/detectors/index";
import { resolveEntities } from "@/lib/anonymize/resolution/resolver";
import { DIRECT_IDENTIFIER_TYPES, type DetectedEntity } from "@/lib/anonymize/types";

const PLACEHOLDER =
  /^\[(?:NAME|EMAIL|PHONE|URL|USERNAME|HANDLE|ADDRESS|PIN|FINANCIAL|ID|IP|MEDICAL|SECRET|PERSON_\d+|ORGANIZATION_\d+|LOCATION_\d+|ENTITY_\d+|EMAIL_\d+|PHONE_\d+|REDACTED|REPLACED)\]$/i;

const RESIDUAL_PATTERNS: Array<{ type: string; pattern: RegExp }> = [
  { type: "email", pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i },
  { type: "pan", pattern: /\b[A-Z]{5}\d{4}[A-Z]\b/ },
  { type: "gstin", pattern: /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/ },
  { type: "voter_id", pattern: /\b[A-Z]{2}\/\d{1,3}\/\d{1,3}\/\d{6,7}\b/ },
  { type: "medical_record", pattern: /\b(?:APH|CLN|MED|UHID|MRN|APT|PAT|HOSP|HSP|RX)[-/]\d{4}[-/]\d{3,6}(?:[-/][A-Z0-9]{1,6})?\b/ },
  { type: "secret", pattern: /\b(?:(?:sk|pk|rk)_(?:live|test|prod)_[A-Za-z0-9]{8,}|AKIA[A-Z0-9]{16}|Bearer\s+[A-Za-z0-9\-._~+/=]{16,}|eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}|whsec_[A-Za-z0-9]{16,}|sess_[A-Za-z0-9_-]{16,})\b/ },
  { type: "secret", pattern: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s]+/i },
  { type: "secret", pattern: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/ },
  { type: "identifier", pattern: /(?<![A-Za-z0-9-])(?:NEX-EMP-\d{4}-\d{4}|SEC-\d{4}-\d{5}|PAY-\d{4}-\d{6}|INV-\d{4}-\d{5}|CIV-\d{4}-\d{4,8}|ITR-\d{4}-\d{4,8}|AUD-\d{4}-\d{3,8}|POL-\d{4}-\d{4,8}|CLM-\d{4}-\d{4,8})(?:[-/][A-Z0-9]{1,6})?\b/ },
  { type: "identifier", pattern: /\b[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}\b/ },
  { type: "identifier", pattern: /\[[A-Z0-9_]+\][-/][A-Z0-9]{1,6}\b/ },
  { type: "address", pattern: /\b(?:[A-Z][A-Za-z]+\s+)?(?:Business|Tech|IT|Industrial|Office)\s+Park\b/ },
  { type: "address", pattern: /\b(?:Office|Suite|Flat)\s+(?:no\.?\s*)?(?:\d+[A-Za-z]?|[A-Z])\b/i },
  { type: "phone", pattern: /(?:\+91[\s-]?[6-9]\d{9}|\+91[\s-]?[6-9]\d{4}[\s-]?\d{5}|\b[6-9]\d{4}[\s-]\d{5}\b)/ },
  { type: "ifsc", pattern: /\b[A-Z]{4}0[A-Z0-9]{6}\b/ },
  { type: "upi", pattern: /\b[a-zA-Z0-9.\-_]{2,}@[a-zA-Z][a-zA-Z0-9]{1,}\b/ },
  { type: "address", pattern: /\b(?:\d{1,2}(?:st|nd|rd|th)\s+floor|floor\s+\d{1,2}|shop\s+(?:no\.?\s*)?\d+|conference\s+room\s+[A-Z0-9]+|[A-Z][A-Za-z]+\s+Tower)\b/i },
  { type: "address", pattern: /\b(?:Tower|Block|Wing|Building)\s+[A-Z0-9]\b/ },
  { type: "organization", pattern: /\b(?:Pvt\.?\s*Ltd\.?|Private Limited)\b/ },
  { type: "organization", pattern: /\[[A-Z0-9_]+\]\s+(?:Hospitals?|Clinic|Labs|Pvt\.?\s*Ltd\.?|Ltd\.?)\b/ },
  { type: "corrupted-placeholder", pattern: /\b[A-Z0-9]+-\[(?:MEDICAL|ID|ADDRESS|FINANCIAL)\]/ },
];

function groupedNumberType(output: string): string | null {
  const match = output.match(/\b\d{4}\s\d{4}\s\d{4}\b/);
  if (!match || match.index === undefined) return null;
  const context = output.slice(Math.max(0, match.index - 36), match.index + match[0].length + 36).toLowerCase();
  if (/\b(bank|account|a\/c|acct|salary|ifsc)\b/.test(context) && !/\b(aadhaar|aadhar|uidai|uid)\b/.test(context)) {
    return "bank_account";
  }
  return "aadhaar";
}

function contextualBankAccount(output: string): boolean {
  const pattern = /\b\d{9,18}\b/g;
  for (const match of output.matchAll(pattern)) {
    const start = match.index ?? 0;
    const context = output.slice(Math.max(0, start - 40), start + match[0].length + 40).toLowerCase();
    if (/\b(bank|account|a\/c|acct|salary|ifsc)\b/.test(context) && !/\b(aadhaar|aadhar|uidai)\b/.test(context)) {
      return true;
    }
  }
  return false;
}

export function findRemainingSensitiveSpans(output: string, entities: DetectedEntity[] = []): string[] {
  const spans = new Set<string>();
  const normalize = (value: string) => value.toLowerCase().replace(/[.,;:]+$/g, "");
  const preserved = new Set(
    entities.filter((entity) => entity.action === "preserved").map((entity) => normalize(entity.text)),
  );
  const resolved = resolveEntities(detectEntities(output));

  for (const entity of resolved) {
    if (PLACEHOLDER.test(entity.text.trim())) continue;
    if (/\[[A-Z0-9_]+\]/.test(entity.text)) continue;
    if ([...preserved].some((text) => text === normalize(entity.text) || text.includes(normalize(entity.text)))) continue;
    if (DIRECT_IDENTIFIER_TYPES.has(entity.type) && entity.confidence >= 0.8) {
      spans.add(`${entity.type}:${entity.text}`);
    }
    if (["organization", "employer", "hospital", "school", "address", "neighborhood"].includes(entity.type) && entity.confidence >= 0.8) {
      spans.add(`${entity.type}:${entity.text}`);
    }
  }

  for (const item of RESIDUAL_PATTERNS) {
    const match = output.match(item.pattern);
    if (!match?.[0] || match.index === undefined) continue;
    if ([...preserved].some((text) => text.includes(normalize(match[0])))) continue;
    spans.add(`${item.type}:${match[0]}`);
  }

  for (const entity of entities) {
    if (entity.action === "preserved") continue;
    if (entity.text.trim().length < 4) continue;
    if (PLACEHOLDER.test(entity.text.trim())) continue;
    if (output.toLowerCase().includes(normalize(entity.text))) {
      spans.add(`${entity.type}:${entity.text}`);
    }
  }

  for (const match of output.matchAll(/\b[1-9]\d{5}\b/g)) {
    const start = match.index ?? 0;
    const context = output.slice(Math.max(0, start - 36), start + match[0].length + 12).toLowerCase();
    if (/\b(pin|pincode|postal|address|road|nagar|bengaluru|bangalore|mumbai|delhi|chennai|hyderabad|pune|noida)\b/.test(context)) {
      if (![...preserved].some((text) => text.includes(match[0]))) {
        spans.add(`postal_code:${match[0]}`);
      }
    }
  }

  const lower = output.toLowerCase();
  for (const org of ORGANIZATION_SET) {
    if (org.length < 4) continue;
    if ([...preserved].some((text) => text.includes(org))) continue;
    if (new RegExp(`\\b${org.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(lower)) {
      spans.add(`organization:${org}`);
    }
  }

  return [...spans];
}

export function findRemainingDirectPii(output: string): string[] {
  const resolved = resolveEntities(detectEntities(output));
  const fromDetectors = resolved
    .filter((entity) => DIRECT_IDENTIFIER_TYPES.has(entity.type))
    .filter((entity) => !PLACEHOLDER.test(entity.text.trim()))
    .filter((entity) => !/\[(?:ID|NAME|EMAIL|PHONE|MEDICAL|FINANCIAL)\]/.test(entity.text))
    .filter((entity) => entity.confidence >= 0.8)
    .map((entity) => entity.type);

  const fromPatterns = RESIDUAL_PATTERNS.filter(
    (item) => !["organization", "address"].includes(item.type) && item.pattern.test(output),
  ).map((item) => item.type);
  const grouped = groupedNumberType(output);
  if (grouped) fromPatterns.push(grouped);
  if (contextualBankAccount(output)) fromPatterns.push("bank_account");
  return [...new Set([...fromDetectors, ...fromPatterns])];
}

export function findPartialIdentifiers(output: string): string[] {
  const findings: string[] = [];
  if (/\*{2,}\d{2,4}\b/.test(output)) findings.push("masked-identifier");
  if (/\b(?:ending(?:\s+in)?|last(?:\s+\d)?\s+digits?)\s+\d{2,4}\b/i.test(output)) {
    findings.push("partial-identifier");
  }
  for (const match of output.matchAll(/\b\d{4}\b/g)) {
    const start = match.index ?? 0;
    const context = output.slice(Math.max(0, start - 24), start + match[0].length + 24).toLowerCase();
    if (/\b(aadhaar|account|card|phone|ending)\b/.test(context)) {
      findings.push("partial-identifier");
      break;
    }
  }
  if (/\b[6-9]\d{9}\b/.test(output) && /\b(phone|mobile|call|contact|whatsapp|tel)\b/i.test(output)) {
    findings.push("phone");
  } else if (/\b[6-9]\d{9}\b/.test(output)) {
    findings.push("unlabeled-10-digit-number");
  }
  return findings;
}
