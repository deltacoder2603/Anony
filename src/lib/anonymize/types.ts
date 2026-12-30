export type PrivacyLevel = "low" | "balanced" | "high";

export type EntityCategory =
  | "person"
  | "contact"
  | "location"
  | "organization"
  | "financial"
  | "medical"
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
  | "hostel"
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
  | "gstin"
  | "amount"
  | "passport"
  | "voter_id"
  | "driving_licence"
  | "medical_record"
  | "diagnosis"
  | "medication"
  | "ip"
  | "age"
  | "date"
  | "dob"
  | "gender"
  | "relationship"
  | "job_title"
  | "event"
  | "identifier"
  | "secret";

export type EntityAction = "removed" | "generalized" | "preserved" | "tokenized" | "masked" | "replaced";

export type ConfidenceBand = "high" | "medium" | "low";

export type RiskLevel = "low" | "moderate" | "high";

export type RiskCategory = "direct" | "quasi" | "contextual";

export type OperatorName =
  | "redact"
  | "replace"
  | "generalize"
  | "pseudonymize"
  | "mask"
  | "preserve";

export type TransformationStrategy = OperatorName | "tokenize";

export type ValidationStatus =
  | "no_known_residual_identifiers"
  | "potential_sensitive_information_remains"
  | "high_risk_identifier_detected";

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
  recognizer?: string;
  evidence?: string[];
  explanation?: string;
  recommendedOperator?: OperatorName;
  riskCategory?: RiskCategory;
  policy?: PrivacyLevel;
  strategy?: TransformationStrategy;
  reason?: string;
  needsReview?: boolean;
  pseudonym?: string;
}

export interface RawDetection {
  type: EntityType;
  text: string;
  start: number;
  end: number;
  confidence: number;
  source: string;
  priority: number;
  recognizer?: string;
  evidence?: string[];
  explanation?: string;
  recommendedOperator?: OperatorName;
  riskCategory?: RiskCategory;
}

export interface EntityOverride {
  operator: OperatorName;
}

export interface AnonymizeOptions {
  privacyLevel: PrivacyLevel;
  thirdPerson?: boolean;
  overrides?: Record<string, EntityOverride>;
}

export interface DetectionSummary {
  personalIdentifiers: DetectedEntity[];
  locations: DetectedEntity[];
  organizations: DetectedEntity[];
  contactDetails: DetectedEntity[];
  contextualIdentifiers: DetectedEntity[];
  financialIdentifiers: DetectedEntity[];
  medicalIdentifiers: DetectedEntity[];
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

export interface ResidualFinding {
  type: string;
  severity: "warning" | "error";
  span: string;
  suggestion: string;
}

export interface ValidationResult {
  ok: boolean;
  status: ValidationStatus;
  statusLabel: string;
  remainingDirectPii: string[];
  remainingSpans: string[];
  residualCount: number;
  highRiskFindings: string[];
  residualFindings: ResidualFinding[];
  warnings: string[];
  remediation: string[];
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
  hostel: "location",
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
  gstin: "financial",
  amount: "financial",
  passport: "person",
  voter_id: "person",
  driving_licence: "person",
  medical_record: "medical",
  diagnosis: "medical",
  medication: "medical",
  ip: "contextual",
  age: "contextual",
  date: "contextual",
  dob: "contextual",
  gender: "contextual",
  relationship: "contextual",
  job_title: "contextual",
  event: "contextual",
  identifier: "contextual",
  secret: "contextual",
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
  "gstin",
  "passport",
  "voter_id",
  "driving_licence",
  "medical_record",
  "ip",
  "identifier",
  "secret",
  "dob",
]);

export const ENTITY_PRIORITY: Record<EntityType, number> = {
  secret: 101,
  email: 100,
  url: 95,
  upi: 94,
  credit_card: 93,
  aadhaar: 92,
  pan: 91,
  ssn: 90,
  ifsc: 89,
  gstin: 92,
  passport: 88,
  voter_id: 87,
  driving_licence: 86,
  phone: 85,
  ip: 84,
  bank_account: 83,
  medical_record: 82,
  address: 81,
  postal_code: 80,
  dob: 79,
  school: 78,
  hospital: 77,
  hostel: 76,
  employer: 75,
  organization: 74,
  neighborhood: 72,
  location: 70,
  name: 60,
  handle: 58,
  diagnosis: 54,
  medication: 53,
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

export const VALIDATION_LABELS: Record<ValidationStatus, string> = {
  no_known_residual_identifiers: "No known residual identifiers detected.",
  potential_sensitive_information_remains: "Potential sensitive information remains.",
  high_risk_identifier_detected: "High-risk identifier detected.",
};
