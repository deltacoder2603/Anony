import { applyOperator, EntityMap } from "@/lib/anonymize/operators";
import { POLICY_CONFIGS } from "@/lib/anonymize/policies/config";
import type { PolicyContext, PolicyDecision } from "@/lib/anonymize/policies/types";
import { isPossessiveOrg } from "@/lib/anonymize/transformers/generalize";
import type { DetectedEntity, OperatorName, PrivacyLevel } from "@/lib/anonymize/types";

export function operatorFor(
  entity: DetectedEntity,
  level: PrivacyLevel,
  override?: OperatorName,
): OperatorName {
  if (override) return override;
  const config = POLICY_CONFIGS[level];
  if (entity.needsReview && config.preserveLowConfidence) return "preserve";
  return config.operators[entity.type] ?? config.defaultOperator;
}

export function applyPolicy(
  entity: DetectedEntity,
  level: PrivacyLevel,
  context: PolicyContext,
  entityMap: EntityMap,
  override?: OperatorName,
): PolicyDecision {
  const operator = operatorFor(entity, level, override);
  const result = applyOperator(entity, operator, {
    level,
    entityMap,
    nearbyLocation: context.nearbyLocation,
    possessiveOrg: context.possessiveOrg || isPossessiveOrg(context.original, entity),
  });

  return {
    replacement: result.replacement,
    action: result.action,
    strategy: operator,
    reason: reasonFor(operator, level, entity),
    policy: level,
  };
}

function reasonFor(operator: OperatorName, level: PrivacyLevel, entity: DetectedEntity): string {
  if (entity.needsReview && operator === "preserve") {
    return "Low-confidence detection left unchanged for review.";
  }
  switch (operator) {
    case "redact":
      return `Direct identifier redacted under ${level} privacy.`;
    case "pseudonymize":
      return `Stable placeholder applied under ${level} privacy.`;
    case "generalize":
      return `Detail generalized under ${level} privacy.`;
    case "mask":
      return "Value masked. Masking is not complete anonymization.";
    case "replace":
      return "Value replaced with a fictional substitute.";
    default:
      return `Detail kept under ${level} privacy.`;
  }
}

export type { PolicyContext, PolicyDecision };
export { POLICY_CONFIGS };
