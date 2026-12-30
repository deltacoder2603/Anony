import { redactEntity } from "@/lib/anonymize/transformers/redact";
import { isDirectType } from "@/lib/anonymize/transformers/generalize";
import type { PolicyFn } from "@/lib/anonymize/policies/types";

export const applyLowPolicy: PolicyFn = (entity) => {
  if (entity.needsReview) {
    return {
      replacement: entity.text,
      action: "preserved",
      strategy: "preserve",
      reason: "Low-confidence detection left unchanged for review.",
      policy: "low",
    };
  }

  if (isDirectType(entity.type)) {
    return {
      replacement: redactEntity(entity.type, entity.text),
      action: "removed",
      strategy: "redact",
      reason: "Direct identifier removed under Low privacy.",
      policy: "low",
    };
  }

  return {
    replacement: entity.text,
    action: "preserved",
    strategy: "preserve",
    reason: "Contextual detail kept under Low privacy.",
    policy: "low",
  };
};
