import { GENERIC_ORG_WORDS } from "@/lib/anonymize/dictionaries";
import type { DetectedEntity, EntityType, PrivacyLevel } from "@/lib/anonymize/types";

const DIRECT_IDENTIFIERS = new Set<EntityType>([
  "name",
  "email",
  "phone",
  "url",
  "handle",
  "address",
  "credit_card",
  "bank_account",
  "aadhaar",
  "pan",
  "ssn",
  "upi",
  "ip",
  "identifier",
]);

function ageBand(text: string): string {
  const age = Number(text.match(/\d{1,2}/)?.[0] ?? "0");
  if (age < 13) return "a child";
  if (age < 18) return "a teenager";
  if (age < 23) return "someone in their early twenties";
  if (age < 30) return "someone in their twenties";
  if (age < 40) return "someone in their thirties";
  if (age < 50) return "someone in their forties";
  if (age < 65) return "a middle-aged adult";
  return "an older adult";
}

function generalizeSchool(text: string, level: PrivacyLevel): string {
  const lower = text.toLowerCase();
  if (level === "high") return "a university";
  if (/\b(iit|nit|iiit|iim|bits|aiims)\b/.test(lower)) return "a premier technical institute";
  if (/engineering|technology|polytechnic|psit|institute/.test(lower)) {
    return "a private engineering institution";
  }
  if (/medical|aiims|mbbs/.test(lower)) return "a medical institution";
  if (/school|academy/.test(lower) && !/university|college/.test(lower)) return "a secondary school";
  return "a university";
}

function generalizeOrganization(
  text: string,
  level: PrivacyLevel,
  possessive: boolean,
): string {
  const lower = text.toLowerCase();
  if (GENERIC_ORG_WORDS.has(lower)) return text;
  if (/bank|hdfc|icici|sbi|paypal|stripe/.test(lower)) {
    return possessive ? "bank" : level === "high" ? "an organization" : "a financial institution";
  }
  if (/sequoia|investor/.test(lower)) {
    return possessive ? "investment firm" : "an investment firm";
  }
  if (/hospital|aiims/.test(lower)) {
    return possessive ? "hospital" : "a healthcare organization";
  }
  if (possessive) return level === "high" ? "organization" : "company";
  if (level === "high") return "an organization";
  return "a technology company";
}

function generalizeLocation(
  text: string,
  level: PrivacyLevel,
  nearby: boolean,
): string {
  if (level === "high") return "a city";
  if (nearby) return "a nearby city";
  const lower = text.toLowerCase();
  if (["india", "united states", "usa", "united kingdom", "uk"].includes(lower)) {
    return "the country";
  }
  return "a city";
}

function maskIdentifier(text: string): string {
  if (/employee\s*id/i.test(text)) return "employee ID [ID]";
  if (/student\s*id/i.test(text)) return "student ID [ID]";
  if (/roll/i.test(text)) return "roll number [ID]";
  return "[ID]";
}

function maskFor(type: EntityType): string {
  switch (type) {
    case "name":
      return "[Name]";
    case "email":
      return "[Email]";
    case "phone":
      return "[Phone]";
    case "url":
      return "[URL]";
    case "handle":
      return "[Handle]";
    case "address":
      return "[Address]";
    case "credit_card":
    case "bank_account":
    case "upi":
      return "[Financial ID]";
    case "aadhaar":
    case "pan":
    case "ssn":
    case "identifier":
      return "[ID]";
    case "ip":
      return "[IP address]";
    default:
      return "[Redacted]";
  }
}

export function replacementFor(
  entity: DetectedEntity,
  level: PrivacyLevel,
  options: {
    nearbyLocation: boolean;
    speakerName: boolean;
    dropName: boolean;
    possessiveOrg: boolean;
  },
): { replacement: string; action: DetectedEntity["action"] } {
  if (level === "low") {
    if (DIRECT_IDENTIFIERS.has(entity.type)) {
      return {
        replacement: entity.type === "identifier" ? maskIdentifier(entity.text) : maskFor(entity.type),
        action: "removed",
      };
    }
    return { replacement: entity.text, action: "preserved" };
  }

  switch (entity.type) {
    case "name":
      return {
        replacement: options.speakerName || options.dropName ? "" : "a person",
        action: "generalized",
      };
    case "identifier":
      return { replacement: maskIdentifier(entity.text), action: "removed" };
    case "email":
    case "phone":
    case "url":
    case "handle":
    case "address":
    case "credit_card":
    case "bank_account":
    case "aadhaar":
    case "pan":
    case "ssn":
    case "upi":
    case "ip":
      return { replacement: maskFor(entity.type), action: "removed" };
    case "school":
      return { replacement: generalizeSchool(entity.text, level), action: "generalized" };
    case "employer":
    case "organization":
      return {
        replacement: generalizeOrganization(entity.text, level, options.possessiveOrg),
        action: GENERIC_ORG_WORDS.has(entity.text.toLowerCase()) ? "preserved" : "generalized",
      };
    case "location":
      return {
        replacement: generalizeLocation(entity.text, level, options.nearbyLocation),
        action: "generalized",
      };
    case "age":
      return {
        replacement:
          level === "high"
            ? ""
            : entity.text.toLowerCase().includes("year-old")
              ? ""
              : ageBand(entity.text),
        action: "generalized",
      };
    case "date":
      return {
        replacement: level === "high" ? "a recent date" : "a specific date",
        action: "generalized",
      };
    case "relationship":
      return {
        replacement: level === "high" ? "a close contact" : entity.text,
        action: level === "high" ? "generalized" : "preserved",
      };
    default:
      return { replacement: maskFor(entity.type), action: "removed" };
  }
}

export function isSpeakerName(original: string, entity: DetectedEntity): boolean {
  if (entity.type !== "name") return false;
  const before = original.slice(Math.max(0, entity.start - 16), entity.start).toLowerCase();
  return /(?:i'm|i am|my name is|this is|call me)\s+$/.test(before);
}

export function shouldDropName(original: string, entity: DetectedEntity): boolean {
  if (entity.type !== "name") return false;
  const before = original.slice(Math.max(0, entity.start - 28), entity.start).toLowerCase();
  return /(?:manager|girlfriend|boyfriend|wife|husband|partner|friend|colleague|customer|brother|sister|mother|father|mom|dad)\s+$/.test(
    before,
  );
}

export function isPossessiveOrg(original: string, entity: DetectedEntity): boolean {
  if (!["organization", "employer", "school"].includes(entity.type)) return false;
  const before = original.slice(Math.max(0, entity.start - 6), entity.start).toLowerCase();
  return /(?:my|our)\s+$/.test(before);
}

export function agePhrase(text: string, level: PrivacyLevel): string {
  if (level === "high") return "";
  return ageBand(text).replace("someone in their", "in my");
}
