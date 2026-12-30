export type PrivacyLevel = "low" | "balanced" | "high";

export type EntityCategory =
  | "person"
  | "contact"
  | "location"
  | "organization"
  | "financial"
  | "contextual";

export type EntityType =
  | "name"
  | "email"
  | "phone"
  | "url"
  | "handle"
  | "address"
  | "location"
  | "neighborhood"
  | "postal_code"
  | "school"
  | "employer"
  | "organization"
  | "hospital"
  | "credit_card"
  | "bank_account"
  | "aadhaar"
  | "pan"
  | "ssn"
  | "upi"
  | "ifsc"
  | "amount"
  | "ip"
  | "age"
  | "date"
  | "dob"
  | "gender"
  | "relationship"
  | "job_title"
  | "event"
  | "identifier";

export type EntityAction = "removed" | "generalized" | "preserved" | "tokenized";

export type ConfidenceBand = "high" | "medium" | "low";

export type RiskLevel = "low" | "moderate" | "high";

export type TransformationStrategy =
  | "redact"
  | "replace"
  | "generalize"
  | "tokenize"
  | "preserve";

export interface DetectedEntity {
  id: string;
  type: EntityType;
  category: EntityCategory;
  text: string;
  start: number;
  end: number;
  replacement: string;
  action: EntityAction;
  confidence: number;
  source: string;
  policy?: PrivacyLevel;
  strategy?: TransformationStrategy;
  reason?: string;
  needsReview?: boolean;
}

export interface RawDetection {
  type: EntityType;
  text: string;
  start: number;
  end: number;
  confidence: number;
  source: string;
  priority: number;
}

export interface AnonymizeOptions {
  privacyLevel: PrivacyLevel;
  thirdPerson?: boolean;
}

export interface DetectionSummary {
  personalIdentifiers: DetectedEntity[];
  locations: DetectedEntity[];
  organizations: DetectedEntity[];
  contactDetails: DetectedEntity[];
  contextualIdentifiers: DetectedEntity[];
  financialIdentifiers: DetectedEntity[];
}

export interface TransformationExplanation {
  id: string;
  original: string;
  replacement: string;
  type: EntityType;
  action: EntityAction;
  confidence: number;
  source: string;
  reason: string;
}

export interface RiskFactor {
  id: string;
  label: string;
  weight: number;
}

export interface RiskAssessment {
  level: RiskLevel;
  score: number;
  factors: RiskFactor[];
  disclaimer: string;
}

export interface ValidationIssue {
  code: string;
  severity: "info" | "warning" | "error";
  message: string;
}

export interface ValidationResult {
  ok: boolean;
  remainingDirectPii: string[];
  issues: ValidationIssue[];
}

export interface AnonymizeResult {
  original: string;
  anonymized: string;
  entities: DetectedEntity[];
  summary: DetectionSummary;
  privacyLevel: PrivacyLevel;
  thirdPerson: boolean;
  risk: RiskAssessment;
  validation: ValidationResult;
  uncertain: DetectedEntity[];
  explanations: TransformationExplanation[];
}

export const CATEGORY_BY_TYPE: Record<EntityType, EntityCategory> = {
  name: "person",
  email: "contact",
  phone: "contact",
  url: "contact",
  handle: "contact",
  address: "location",
  location: "location",
  neighborhood: "location",
  postal_code: "location",
  school: "organization",
  employer: "organization",
  organization: "organization",
  hospital: "organization",
  credit_card: "financial",
  bank_account: "financial",
  aadhaar: "financial",
  pan: "financial",
  ssn: "financial",
  upi: "financial",
  ifsc: "financial",
  amount: "financial",
  ip: "contextual",
  age: "contextual",
  date: "contextual",
  dob: "contextual",
  gender: "contextual",
  relationship: "contextual",
  job_title: "contextual",
  event: "contextual",
  identifier: "contextual",
};

export const DIRECT_IDENTIFIER_TYPES = new Set<EntityType>([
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
  "ip",
  "identifier",
  "dob",
]);

export const ENTITY_PRIORITY: Record<EntityType, number> = {
  email: 100,
  url: 95,
  upi: 94,
  credit_card: 93,
  aadhaar: 92,
  pan: 91,
  ssn: 90,
  ifsc: 89,
  phone: 88,
  ip: 87,
  bank_account: 86,
  address: 85,
  postal_code: 84,
  dob: 83,
  school: 80,
  hospital: 79,
  employer: 78,
  organization: 76,
  neighborhood: 72,
  location: 70,
  name: 60,
  handle: 58,
  job_title: 52,
  age: 50,
  date: 48,
  gender: 44,
  relationship: 40,
  event: 36,
  amount: 34,
  identifier: 30,
};

export const RISK_DISCLAIMER =
  "This is a rule-based review aid. It does not measure the actual probability of re-identification.";
