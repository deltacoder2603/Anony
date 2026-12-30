import { GENERIC_ORG_WORDS } from "@/lib/anonymize/dictionaries";
import type { PolicyFn } from "@/lib/anonymize/policies/types";
import {
  ageBand,
  generalizeLocation,
  generalizeOrganization,
  generalizeSchool,
  isDirectType,
} from "@/lib/anonymize/transformers/generalize";
import { maskIdentifier, redactEntity } from "@/lib/anonymize/transformers/redact";

export const applyBalancedPolicy: PolicyFn = (entity, context) => {
  if (entity.needsReview) {
    return {
      replacement: entity.text,
      action: "preserved",
      strategy: "preserve",
      reason: "Low-confidence detection left unchanged for review.",
      policy: "balanced",
    };
  }

  if (entity.type === "name") {
    const namedIntroduction = /my name is\s+$/i.test(
      context.original.slice(Math.max(0, entity.start - 16), entity.start),
    );
    return {
      replacement: namedIntroduction ? "a person" : context.speakerName || context.dropName ? "" : "a person",
      action: "generalized",
      strategy: "generalize",
      reason: "Person name generalized under Balanced privacy.",
      policy: "balanced",
    };
  }

  if (entity.type === "identifier") {
    return {
      replacement: maskIdentifier(entity.text),
      action: "removed",
      strategy: "redact",
      reason: "Sensitive identifier removed under Balanced privacy.",
      policy: "balanced",
    };
  }

  if (isDirectType(entity.type)) {
    return {
      replacement: redactEntity(entity.type, entity.text),
      action: "removed",
      strategy: "redact",
      reason: "Direct identifier removed under Balanced privacy.",
      policy: "balanced",
    };
  }

  switch (entity.type) {
    case "school":
      return {
        replacement: generalizeSchool(entity.text, "balanced"),
        action: "generalized",
        strategy: "generalize",
        reason: "Specific institution generalized under Balanced privacy.",
        policy: "balanced",
      };
    case "hospital":
    case "employer":
    case "organization":
      return {
        replacement: generalizeOrganization(entity.text, "balanced", context.possessiveOrg),
        action: GENERIC_ORG_WORDS.has(entity.text.toLowerCase()) ? "preserved" : "generalized",
        strategy: GENERIC_ORG_WORDS.has(entity.text.toLowerCase()) ? "preserve" : "generalize",
        reason: "Specific organization generalized under Balanced privacy.",
        policy: "balanced",
      };
    case "location":
    case "neighborhood":
      return {
        replacement: generalizeLocation(entity.text, "balanced", context.nearbyLocation),
        action: "generalized",
        strategy: "generalize",
        reason: "Specific location generalized under Balanced privacy.",
        policy: "balanced",
      };
    case "age":
      return {
        replacement: entity.text.toLowerCase().includes("year-old") ? "" : ageBand(entity.text),
        action: "generalized",
        strategy: "generalize",
        reason: "Exact age broadened under Balanced privacy.",
        policy: "balanced",
      };
    case "date":
      return {
        replacement: "a specific date",
        action: "generalized",
        strategy: "generalize",
        reason: "Exact date generalized under Balanced privacy.",
        policy: "balanced",
      };
    case "amount":
      return {
        replacement: entity.text,
        action: "preserved",
        strategy: "preserve",
        reason: "Financial amount kept because it may be needed to answer the question.",
        policy: "balanced",
      };
    case "job_title":
    case "relationship":
    case "gender":
    case "event":
      return {
        replacement: entity.text,
        action: "preserved",
        strategy: "preserve",
        reason: "Contextual detail kept so the original question stays intact.",
        policy: "balanced",
      };
    default:
      return {
        replacement: entity.text,
        action: "preserved",
        strategy: "preserve",
        reason: "No Balanced transformation applied.",
        policy: "balanced",
      };
  }
};
