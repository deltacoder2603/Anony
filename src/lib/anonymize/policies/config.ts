import type { EntityType, OperatorName, PrivacyLevel } from "@/lib/anonymize/types";

export interface PolicyConfig {
  level: PrivacyLevel;
  operators: Partial<Record<EntityType, OperatorName>>;
  defaultOperator: OperatorName;
  preserveLowConfidence: boolean;
}

const DIRECT_REDACT: Partial<Record<EntityType, OperatorName>> = {
  email: "redact",
  phone: "redact",
  url: "redact",
  handle: "redact",
  address: "redact",
  postal_code: "redact",
  credit_card: "redact",
  bank_account: "redact",
  aadhaar: "redact",
  pan: "redact",
  ssn: "redact",
  upi: "redact",
  ifsc: "redact",
  gstin: "redact",
  passport: "redact",
  voter_id: "redact",
  driving_licence: "redact",
  medical_record: "redact",
  ip: "redact",
  identifier: "redact",
  secret: "redact",
  dob: "redact",
};

export const LOW_POLICY: PolicyConfig = {
  level: "low",
  defaultOperator: "preserve",
  preserveLowConfidence: true,
  operators: {
    ...DIRECT_REDACT,
    name: "redact",
  },
};

export const BALANCED_POLICY: PolicyConfig = {
  level: "balanced",
  defaultOperator: "preserve",
  preserveLowConfidence: true,
  operators: {
    ...DIRECT_REDACT,
    name: "pseudonymize",
    school: "pseudonymize",
    employer: "pseudonymize",
    organization: "pseudonymize",
    hospital: "pseudonymize",
    location: "generalize",
    neighborhood: "generalize",
    hostel: "generalize",
    age: "generalize",
    date: "generalize",
    diagnosis: "redact",
    medication: "redact",
  },
};

export const HIGH_POLICY: PolicyConfig = {
  level: "high",
  defaultOperator: "generalize",
  preserveLowConfidence: true,
  operators: {
    ...DIRECT_REDACT,
    name: "pseudonymize",
    school: "generalize",
    employer: "generalize",
    organization: "generalize",
    hospital: "generalize",
    location: "generalize",
    neighborhood: "generalize",
    hostel: "generalize",
    age: "generalize",
    date: "generalize",
    relationship: "generalize",
    job_title: "generalize",
    amount: "generalize",
    diagnosis: "generalize",
    medication: "generalize",
    gender: "redact",
    event: "generalize",
  },
};

export const POLICY_CONFIGS: Record<PrivacyLevel, PolicyConfig> = {
  low: LOW_POLICY,
  balanced: BALANCED_POLICY,
  high: HIGH_POLICY,
};
