import type { EntityType } from "@/lib/anonymize/types";

export function redactValue(type: EntityType): string {
  switch (type) {
    case "name":
      return "[NAME]";
    case "email":
      return "[EMAIL]";
    case "phone":
      return "[PHONE]";
    case "url":
      return "[URL]";
    case "handle":
      return "[USERNAME]";
    case "address":
    case "hostel":
      return "[ADDRESS]";
    case "postal_code":
      return "[PIN]";
    case "credit_card":
    case "bank_account":
    case "upi":
    case "amount":
      return "[FINANCIAL]";
    case "ifsc":
    case "gstin":
    case "aadhaar":
    case "pan":
    case "ssn":
    case "passport":
    case "voter_id":
    case "driving_licence":
    case "identifier":
    case "dob":
      return "[ID]";
    case "medical_record":
    case "diagnosis":
    case "medication":
      return "[MEDICAL]";
    case "ip":
      return "[IP]";
    case "secret":
      return "[SECRET]";
    default:
      return `[${type.toUpperCase()}]`;
  }
}

export function redactIdentifierPhrase(text: string): string {
  if (/\bemployee\s*id\b/i.test(text)) return "employee ID [ID]";
  if (/\bstudent\s*id\b/i.test(text)) return "student ID [ID]";
  if (/\broll\b/i.test(text)) return "roll number [ID]";
  if (/\benrollment\b|\benrolment\b/i.test(text)) return "enrollment number [ID]";
  return "[ID]";
}
