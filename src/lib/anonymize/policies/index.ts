import { applyBalancedPolicy } from "@/lib/anonymize/policies/balanced";
import { applyHighPolicy } from "@/lib/anonymize/policies/high";
import { applyLowPolicy } from "@/lib/anonymize/policies/low";
import type { PolicyContext, PolicyDecision } from "@/lib/anonymize/policies/types";
import type { DetectedEntity, PrivacyLevel } from "@/lib/anonymize/types";

const POLICIES = {
  low: applyLowPolicy,
  balanced: applyBalancedPolicy,
  high: applyHighPolicy,
};

export function applyPolicy(
  entity: DetectedEntity,
  level: PrivacyLevel,
  context: PolicyContext,
): PolicyDecision {
  return POLICIES[level](entity, context);
}

export type { PolicyContext, PolicyDecision };
