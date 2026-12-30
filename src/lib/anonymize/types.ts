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
  | "school"
  | "employer"
  | "organization"
  | "credit_card"
  | "bank_account"
  | "aadhaar"
  | "pan"
  | "ssn"
  | "upi"
  | "ip"
  | "age"
  | "date"
  | "relationship"
  | "identifier";

export interface DetectedEntity {
  id: string;
  type: EntityType;
  category: EntityCategory;
  text: string;
  start: number;
  end: number;
  replacement: string;
  action: "removed" | "generalized" | "preserved";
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
}

export interface AnonymizeResult {
  original: string;
  anonymized: string;
  entities: DetectedEntity[];
  summary: DetectionSummary;
  privacyLevel: PrivacyLevel;
  thirdPerson: boolean;
}

export const CATEGORY_BY_TYPE: Record<EntityType, EntityCategory> = {
  name: "person",
  email: "contact",
  phone: "contact",
  url: "contact",
  handle: "contact",
  address: "location",
  location: "location",
  school: "organization",
  employer: "organization",
  organization: "organization",
  credit_card: "financial",
  bank_account: "financial",
  aadhaar: "financial",
  pan: "financial",
  ssn: "financial",
  upi: "financial",
  ip: "contextual",
  age: "contextual",
  date: "contextual",
  relationship: "contextual",
  identifier: "contextual",
};
