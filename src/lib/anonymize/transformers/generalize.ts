import { GENERIC_ORG_WORDS } from "@/lib/anonymize/dictionaries";
import type { DetectedEntity, EntityType, PrivacyLevel } from "@/lib/anonymize/types";

export function ageBand(text: string): string {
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

export function agePhrase(text: string, level: PrivacyLevel): string {
  if (level === "high") return "";
  return ageBand(text).replace("someone in their", "in my");
}

export function generalizeSchool(text: string, level: PrivacyLevel): string {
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

export function generalizeOrganization(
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
  if (/hospital|aiims|apollo|fortis|clinic/.test(lower)) {
    return possessive ? "hospital" : "a healthcare organization";
  }
  if (possessive) return level === "high" ? "organization" : "company";
  if (level === "high") return "an organization";
  return "a technology company";
}

export function generalizeLocation(text: string, level: PrivacyLevel, nearby: boolean): string {
  if (level === "high") return "a city";
  if (nearby) return "a nearby city";
  const lower = text.toLowerCase();
  if (["india", "united states", "usa", "united kingdom", "uk"].includes(lower)) {
    return "the country";
  }
  return "a city";
}

export function generalizeAmount(): string {
  return "a specific amount";
}

export function isSpeakerName(original: string, entity: Pick<DetectedEntity, "type" | "start">): boolean {
  if (entity.type !== "name") return false;
  const before = original.slice(Math.max(0, entity.start - 16), entity.start).toLowerCase();
  return /(?:i'm|i am|my name is|this is|call me)\s+$/.test(before);
}

export function shouldDropName(original: string, entity: Pick<DetectedEntity, "type" | "start">): boolean {
  if (entity.type !== "name") return false;
  const before = original.slice(Math.max(0, entity.start - 28), entity.start).toLowerCase();
  return /(?:manager|girlfriend|boyfriend|wife|husband|partner|friend|colleague|customer|brother|sister|mother|father|mom|dad|boss)\s+$/.test(
    before,
  );
}

export function isPossessiveOrg(
  original: string,
  entity: Pick<DetectedEntity, "type" | "start">,
): boolean {
  if (!["organization", "employer", "school", "hospital"].includes(entity.type)) return false;
  const before = original.slice(Math.max(0, entity.start - 6), entity.start).toLowerCase();
  return /(?:my|our)\s+$/.test(before);
}

export function isDirectType(type: EntityType): boolean {
  return [
    "name",
    "email",
    "phone",
    "url",
    "handle",
    "address",
    "postal_code",
    "credit_card",
    "bank_account",
    "aadhaar",
    "pan",
    "ssn",
    "upi",
    "ifsc",
    "gstin",
    "ip",
    "identifier",
    "dob",
    "passport",
    "voter_id",
    "driving_licence",
    "medical_record",
  ].includes(type);
}
