import { GENERIC_ORG_WORDS } from "@/lib/anonymize/dictionaries";
import type { PolicyFn } from "@/lib/anonymize/policies/types";
import {
  generalizeLocation,
  generalizeOrganization,
  generalizeSchool,
  isDirectType,
} from "@/lib/anonymize/transformers/generalize";
import { maskIdentifier, redactEntity } from "@/lib/anonymize/transformers/redact";
import { generalizeAmount } from "@/lib/anonymize/transformers/generalize";

export const applyHighPolicy: PolicyFn = (entity, context) => {
  if (entity.needsReview && !isDirectType(entity.type)) {
    return {
      replacement: entity.text,
      action: "preserved",
      strategy: "preserve",
      reason: "Low-confidence detection left unchanged for review.",
      policy: "high",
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
      reason: "Person name removed or generalized under High privacy.",
      policy: "high",
    };
  }

  if (entity.type === "identifier") {
    return {
      replacement: maskIdentifier(entity.text),
      action: "removed",
      strategy: "redact",
      reason: "Sensitive identifier removed under High privacy.",
      policy: "high",
    };
  }

  if (isDirectType(entity.type)) {
    return {
      replacement: redactEntity(entity.type, entity.text),
      action: "removed",
      strategy: "redact",
      reason: "Direct identifier removed under High privacy.",
      policy: "high",
    };
  }

  switch (entity.type) {
    case "school":
      return {
        replacement: generalizeSchool(entity.text, "high"),
        action: "generalized",
        strategy: "generalize",
        reason: "Institution generalized under High privacy.",
        policy: "high",
      };
    case "hospital":
    case "employer":
    case "organization":
      return {
        replacement: generalizeOrganization(entity.text, "high", context.possessiveOrg),
        action: GENERIC_ORG_WORDS.has(entity.text.toLowerCase()) ? "preserved" : "generalized",
        strategy: GENERIC_ORG_WORDS.has(entity.text.toLowerCase()) ? "preserve" : "generalize",
        reason: "Organization generalized under High privacy.",
        policy: "high",
      };
    case "location":
    case "neighborhood":
      return {
        replacement: generalizeLocation(entity.text, "high", context.nearbyLocation),
        action: "generalized",
        strategy: "generalize",
        reason: "Location generalized under High privacy.",
        policy: "high",
      };
    case "age":
      return {
        replacement: "",
        action: "generalized",
        strategy: "generalize",
        reason: "Exact age removed under High privacy.",
        policy: "high",
      };
    case "date":
      return {
        replacement: "a recent date",
        action: "generalized",
        strategy: "generalize",
        reason: "Exact date generalized under High privacy.",
        policy: "high",
      };
    case "relationship":
      return {
        replacement: "a close contact",
        action: "generalized",
        strategy: "generalize",
        reason: "Relationship detail generalized under High privacy.",
        policy: "high",
      };
    case "amount":
      return {
        replacement: generalizeAmount(),
        action: "generalized",
        strategy: "generalize",
        reason: "Exact financial amount generalized under High privacy.",
        policy: "high",
      };
    case "job_title":
      return {
        replacement: "a professional",
        action: "generalized",
        strategy: "generalize",
        reason: "Specific job title generalized under High privacy.",
        policy: "high",
      };
    case "gender":
    case "event":
      return {
        replacement: "",
        action: "generalized",
        strategy: "generalize",
        reason: "Identifying personal context reduced under High privacy.",
        policy: "high",
      };
    default:
      return {
        replacement: redactEntity(entity.type, entity.text),
        action: "removed",
        strategy: "redact",
        reason: "Remaining identifier removed under High privacy.",
        policy: "high",
      };
  }
};
