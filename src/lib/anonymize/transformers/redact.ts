import type { EntityType } from "@/lib/anonymize/types";

export function maskIdentifier(text: string): string {
  if (/employee\s*id/i.test(text)) return "employee ID [ID]";
  if (/student\s*id/i.test(text)) return "student ID [ID]";
  if (/roll/i.test(text)) return "roll number [ID]";
  return "[ID]";
}

export function redactEntity(type: EntityType, text: string): string {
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
    case "postal_code":
      return "[Postal code]";
    case "credit_card":
    case "bank_account":
    case "upi":
      return "[Financial ID]";
    case "ifsc":
    case "aadhaar":
    case "pan":
    case "ssn":
    case "identifier":
    case "dob":
      return type === "identifier" ? maskIdentifier(text) : "[ID]";
    case "ip":
      return "[IP address]";
    default:
      return "[REDACTED]";
  }
}
