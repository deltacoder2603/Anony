import { checkConsistency } from "@/lib/anonymize/validators/consistency";
import { checkGrammar } from "@/lib/anonymize/validators/grammar";
import { findRemainingDirectPii } from "@/lib/anonymize/validators/pii-check";
import type { DetectedEntity, ValidationResult } from "@/lib/anonymize/types";

export function validateOutput(output: string, entities: DetectedEntity[]): ValidationResult {
  const remainingDirectPii = findRemainingDirectPii(output);
  const issues = [...checkGrammar(output), ...checkConsistency(entities)];

  if (remainingDirectPii.length > 0) {
    issues.push({
      code: "remaining-pii",
      severity: "warning",
      message: "Some direct identifiers may still be present. Review the prompt before sharing.",
    });
  }

  const transformed = entities.filter((entity) => entity.action !== "preserved").length;
  if (entities.length >= 6 && transformed === entities.length) {
    issues.push({
      code: "over-generalization",
      severity: "info",
      message: "Most detected details were changed. Check that the question is still answerable.",
    });
  }

  return {
    ok: remainingDirectPii.length === 0 && issues.every((issue) => issue.severity !== "error"),
    remainingDirectPii,
    issues,
  };
}
