import { recognizeEducation } from "@/lib/anonymize/detectors/contextual/education";
import { recognizeEmployment } from "@/lib/anonymize/detectors/contextual/employment";
import { recognizeRelationships } from "@/lib/anonymize/detectors/contextual/relationships";
import { recognizeLocations } from "@/lib/anonymize/detectors/dictionaries/locations";
import { recognizeNames } from "@/lib/anonymize/detectors/dictionaries/names";
import { recognizeOrganizations } from "@/lib/anonymize/detectors/dictionaries/organizations";
import { recognizeContact } from "@/lib/anonymize/detectors/regex/contact";
import { recognizeFinancial } from "@/lib/anonymize/detectors/regex/financial";
import { recognizeIdentifiers } from "@/lib/anonymize/detectors/regex/identifiers";
import { BaseRecognizer } from "@/lib/anonymize/recognizers/base";
import { recognizeContactExtras } from "@/lib/anonymize/recognizers/contact-extra";
import { recognizeContextualQuasiIds } from "@/lib/anonymize/recognizers/contextual";
import { recognizeFinancialExtras } from "@/lib/anonymize/recognizers/financial-extra";
import { recognizeHindi } from "@/lib/anonymize/recognizers/hindi";
import { recognizeIndianIdentifiers } from "@/lib/anonymize/recognizers/india";
import { recognizeMedical } from "@/lib/anonymize/recognizers/medical";
import { recognizeSecrets } from "@/lib/anonymize/recognizers/secrets";
import { recognizeStructuredIds } from "@/lib/anonymize/recognizers/structured-ids";
import type { EntityType, RawDetection } from "@/lib/anonymize/types";

class FunctionRecognizer extends BaseRecognizer {
  constructor(
    public name: string,
    public supportedEntities: EntityType[],
    private readonly runner: (text: string) => RawDetection[],
    public contextKeywords: string[] = [],
  ) {
    super();
  }

  detect(text: string): RawDetection[] {
    return this.runner(text);
  }
}

export function createDefaultRecognizers(): FunctionRecognizer[] {
  return [
    new FunctionRecognizer("contact", ["email", "phone", "url", "handle", "address", "postal_code"], recognizeContact, [
      "email",
      "phone",
      "mobile",
      "address",
    ]),
    new FunctionRecognizer("contact-extra", ["address", "hostel", "neighborhood"], recognizeContactExtras, ["live at", "hostel", "flat"]),
    new FunctionRecognizer(
      "financial",
      ["upi", "credit_card", "bank_account", "ifsc", "gstin", "amount"],
      recognizeFinancial,
      ["account", "upi", "ifsc", "gstin", "salary"],
    ),
    new FunctionRecognizer("financial-extra", ["identifier"], recognizeFinancialExtras, [
      "loan",
      "transaction",
      "utr",
    ]),
    new FunctionRecognizer(
      "identifiers",
      ["aadhaar", "pan", "ssn", "ip", "identifier"],
      recognizeIdentifiers,
      ["aadhaar", "pan", "employee id"],
    ),
    new FunctionRecognizer(
      "india-identifiers",
      ["aadhaar", "passport", "voter_id", "driving_licence", "gstin", "identifier"],
      recognizeIndianIdentifiers,
      ["passport", "voter", "licence", "enrollment", "gstin", "cin"],
    ),
    new FunctionRecognizer("locations", ["location", "neighborhood"], recognizeLocations, ["city", "state"]),
    new FunctionRecognizer(
      "organizations",
      ["school", "organization", "hospital", "employer"],
      recognizeOrganizations,
      ["university", "work at", "hospital"],
    ),
    new FunctionRecognizer("names", ["name"], recognizeNames, ["my name is", "manager"]),
    new FunctionRecognizer("education", ["school"], recognizeEducation, ["student", "study"]),
    new FunctionRecognizer("employment", ["job_title"], recognizeEmployment, ["engineer", "manager"]),
    new FunctionRecognizer(
      "contextual",
      ["age", "date", "dob", "relationship", "gender", "event"],
      recognizeRelationships,
      ["years old", "girlfriend", "born"],
    ),
    new FunctionRecognizer("secrets", ["secret"], recognizeSecrets, [
      "api key",
      "secret",
      "bearer",
      "token",
      "password",
      "private key",
    ]),
    new FunctionRecognizer("structured-ids", ["identifier", "medical_record"], recognizeStructuredIds, [
      "employee",
      "patient",
      "invoice",
      "payment",
      "case",
      "audit",
      "claim",
    ]),
    new FunctionRecognizer(
      "medical",
      ["medical_record", "name", "diagnosis", "medication", "date"],
      recognizeMedical,
      ["patient", "diagnosed", "prescribed"],
    ),
    new FunctionRecognizer("hindi", ["name", "phone", "bank_account", "location"], recognizeHindi, [
      "mera naam",
      "mobile number",
      "mein rehta",
    ]),
    new FunctionRecognizer("quasi-identifiers", ["date", "event", "identifier"], recognizeContextualQuasiIds, [
      "graduated",
      "batch of",
      "username",
    ]),
  ];
}
