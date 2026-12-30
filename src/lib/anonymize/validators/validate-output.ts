import { canonicalPersonName } from "@/lib/anonymize/operators/pseudonymize";
import { checkConsistency } from "@/lib/anonymize/validators/consistency";
import { checkGrammar } from "@/lib/anonymize/validators/grammar";
import {
  findPartialIdentifiers,
  findRemainingDirectPii,
  findRemainingSensitiveSpans,
} from "@/lib/anonymize/validators/pii-check";
import {
  DIRECT_IDENTIFIER_TYPES,
  VALIDATION_LABELS,
  type DetectedEntity,
  type ResidualFinding,
  type ValidationResult,
  type ValidationStatus,
} from "@/lib/anonymize/types";

const HIGH_RISK = new Set([
  "email",
  "phone",
  "aadhaar",
  "pan",
  "bank_account",
  "credit_card",
  "upi",
  "gstin",
  "passport",
  "medical_record",
  "secret",
  "identifier",
  "corrupted-placeholder",
]);

export function validateOutput(output: string, entities: DetectedEntity[]): ValidationResult {
  const remainingDirectPii = findRemainingDirectPii(output);
  const remainingSpans = findRemainingSensitiveSpans(output, entities);
  const partial = findPartialIdentifiers(output);
  const issues = [...checkGrammar(output), ...checkConsistency(entities)];
  const masked = entities.filter((entity) => entity.action === "masked");

  if (partial.includes("phone") && !remainingDirectPii.includes("phone")) {
    remainingDirectPii.push("phone");
  }

  const highRiskFindings = [
    ...remainingDirectPii.filter((item) => HIGH_RISK.has(item)),
    ...remainingSpans.filter((item) => HIGH_RISK.has(item.split(":")[0] ?? "")),
  ];

  if (remainingDirectPii.length > 0 || remainingSpans.length > 0) {
    issues.push({
      code: "remaining-pii",
      severity: highRiskFindings.length > 0 ? "error" : "warning",
      message:
        remainingSpans.length > 0
          ? `Unresolved sensitive spans remain: ${remainingSpans.slice(0, 6).join(", ")}.`
          : "Some direct identifiers may still be present. Review the prompt before sharing.",
    });
  }

  if (partial.length > 0 || masked.length > 0) {
    issues.push({
      code: "partial-identifier",
      severity: "warning",
      message: "Partial, unlabeled, or masked values remain. Masking is not complete anonymization.",
    });
  }

  const personNames = entities.filter((entity) => entity.type === "name").map((entity) => entity.text);
  const uniquePeople = new Set(personNames.map((name) => canonicalPersonName(name, personNames)));
  const uniquePlaceholders = new Set(
    entities.filter((entity) => entity.type === "name" && entity.pseudonym).map((entity) => entity.pseudonym),
  );
  if (uniquePeople.size > 0 && uniquePlaceholders.size > 0 && uniquePeople.size !== uniquePlaceholders.size) {
    issues.push({
      code: "inconsistent-pseudonym",
      severity: "warning",
      message: "Repeated names may not have received stable placeholders.",
    });
  }

  const status: ValidationStatus =
    highRiskFindings.length > 0
      ? "high_risk_identifier_detected"
      : remainingDirectPii.length > 0 || remainingSpans.length > 0 || issues.some((issue) => issue.severity !== "info")
        ? "potential_sensitive_information_remains"
        : "no_known_residual_identifiers";

  const residualFindings: ResidualFinding[] = remainingSpans.map((item) => {
    const [type, ...rest] = item.split(":");
    const span = rest.join(":") || item;
    const severity = HIGH_RISK.has(type ?? "") ? "error" : "warning";
    return {
      type: type ?? "unknown",
      severity,
      span,
      suggestion:
        severity === "error"
          ? "Remove or redact this high-risk value before sharing."
          : "Review this leftover span and redact it if it is identifying.",
    };
  });

  for (const entity of entities) {
    if (entity.action !== "preserved") continue;
    if (!DIRECT_IDENTIFIER_TYPES.has(entity.type) && entity.type !== "secret") continue;
    if (!output.includes(entity.text)) continue;
    if (residualFindings.some((finding) => finding.span === entity.text)) continue;
    residualFindings.push({
      type: entity.type,
      severity: HIGH_RISK.has(entity.type) || entity.type === "secret" ? "error" : "warning",
      span: entity.text,
      suggestion: "This value was preserved and is still present in the output.",
    });
  }

  for (const type of remainingDirectPii) {
    if (residualFindings.some((finding) => finding.type === type)) continue;
    residualFindings.push({
      type,
      severity: HIGH_RISK.has(type) ? "error" : "warning",
      span: type,
      suggestion:
        HIGH_RISK.has(type)
          ? "Remove or redact this high-risk value before sharing."
          : "Review this leftover identifier and redact it if it is identifying.",
    });
  }

  return {
    ok: status === "no_known_residual_identifiers",
    status,
    statusLabel: VALIDATION_LABELS[status],
    remainingDirectPii,
    remainingSpans,
    residualCount: remainingDirectPii.length + remainingSpans.length,
    highRiskFindings,
    residualFindings,
    warnings: issues.filter((issue) => issue.severity !== "info").map((issue) => issue.message),
    remediation:
      status === "no_known_residual_identifiers"
        ? ["Review the prompt yourself before sharing. Detection can miss unknown formats."]
        : ["Edit or re-run anonymization, or remove the remaining details manually."],
    issues,
  };
}
