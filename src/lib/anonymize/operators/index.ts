import { generalizeAmount, generalizeLocation, generalizeOrganization, generalizeSchool, ageBand } from "@/lib/anonymize/operators/generalize";
import { maskValue } from "@/lib/anonymize/operators/mask";
import { EntityMap, pseudonymKind } from "@/lib/anonymize/operators/pseudonymize";
import { redactIdentifierPhrase, redactValue } from "@/lib/anonymize/operators/redact";
import { replaceValue } from "@/lib/anonymize/operators/replace";
import type { DetectedEntity, OperatorName, PrivacyLevel } from "@/lib/anonymize/types";

export interface OperatorContext {
  level: PrivacyLevel;
  entityMap: EntityMap;
  nearbyLocation: boolean;
  possessiveOrg: boolean;
}

export function applyOperator(
  entity: DetectedEntity,
  operator: OperatorName,
  context: OperatorContext,
): { replacement: string; action: DetectedEntity["action"] } {
  switch (operator) {
    case "preserve":
      return { replacement: entity.text, action: "preserved" };
    case "redact":
      return {
        replacement:
          entity.type === "identifier" ? redactIdentifierPhrase(entity.text) : redactValue(entity.type),
        action: "removed",
      };
    case "mask":
      return { replacement: maskValue(entity.text), action: "masked" };
    case "replace":
      return { replacement: replaceValue(entity.type, entity.text), action: "replaced" };
    case "pseudonymize":
      return {
        replacement: context.entityMap.placeholderFor(pseudonymKind(entity.type), entity.text),
        action: "tokenized",
      };
    case "generalize":
      return { replacement: generalizeEntity(entity, context), action: "generalized" };
    default:
      return { replacement: entity.text, action: "preserved" };
  }
}

function generalizeEntity(entity: DetectedEntity, context: OperatorContext): string {
  switch (entity.type) {
    case "school":
      return generalizeSchool(entity.text, context.level);
    case "hospital":
    case "employer":
    case "organization":
      return generalizeOrganization(entity.text, context.level, context.possessiveOrg);
    case "hostel":
      return context.level === "high" ? "student accommodation" : "a hostel";
    case "location":
    case "neighborhood":
      return generalizeLocation(entity.text, context.level, context.nearbyLocation);
    case "age":
      if (context.level === "high") return "";
      return /year-old/i.test(entity.text) ? "" : ageBand(entity.text);
    case "date":
      return context.level === "high" ? "a recent date" : "a specific date";
    case "amount":
      return generalizeAmount();
    case "relationship":
      return "a close contact";
    case "job_title":
      return "a professional";
    case "diagnosis":
    case "medication":
      return "a medical detail";
    case "name":
      return "a person";
    default:
      return redactValue(entity.type);
  }
}

export { EntityMap, maskValue, redactValue, replaceValue };
