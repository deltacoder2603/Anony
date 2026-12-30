import type { DetectedEntity, RiskFactor } from "@/lib/anonymize/types";

const WEIGHTS: Partial<Record<DetectedEntity["type"], number>> = {
  name: 3,
  email: 4,
  phone: 4,
  address: 4,
  aadhaar: 5,
  pan: 5,
  ssn: 5,
  credit_card: 5,
  bank_account: 4,
  upi: 3,
  gstin: 4,
  identifier: 3,
  secret: 5,
  passport: 5,
  voter_id: 4,
  driving_licence: 4,
  medical_record: 4,
  diagnosis: 2,
  medication: 2,
  hostel: 2,
  location: 2,
  neighborhood: 2,
  school: 2,
  employer: 2,
  organization: 1,
  hospital: 2,
  age: 1,
  date: 1,
  dob: 3,
  relationship: 1,
  job_title: 1,
  event: 2,
  amount: 1,
};

export function scoreEntityRisk(entities: DetectedEntity[]): { score: number; factors: RiskFactor[] } {
  const factors: RiskFactor[] = [];
  let score = 0;

  for (const entity of entities) {
    if (
      entity.action === "removed" ||
      entity.action === "generalized" ||
      entity.action === "tokenized" ||
      entity.action === "replaced"
    ) {
      continue;
    }
    if (entity.action === "masked") {
      score += 1;
      factors.push({
        id: `${entity.id}-masked`,
        label: `${entity.type} was masked and may still be identifying`,
        weight: 1,
      });
      continue;
    }
    const weight = WEIGHTS[entity.type] ?? 0;
    if (!weight) continue;
    score += weight;
    factors.push({
      id: entity.id,
      label: `${entity.type} remains in the prompt`,
      weight,
    });
  }

  return { score, factors };
}

export function combinationFactors(entities: DetectedEntity[]): RiskFactor[] {
  const types = new Set(entities.map((entity) => entity.type));
  const factors: RiskFactor[] = [];

  if (types.has("age") && (types.has("school") || types.has("location"))) {
    factors.push({
      id: "combo-age-education-location",
      label: "Age combined with school or location can narrow identity",
      weight: 3,
    });
  }
  if ((types.has("employer") || types.has("organization")) && types.has("location")) {
    factors.push({
      id: "combo-employer-location",
      label: "Employer combined with location can narrow identity",
      weight: 2,
    });
  }
  if (types.has("job_title") && (types.has("employer") || types.has("organization"))) {
    factors.push({
      id: "combo-role-employer",
      label: "Job title combined with employer can narrow identity",
      weight: 2,
    });
  }
  if (types.has("relationship") && types.has("name")) {
    factors.push({
      id: "combo-relationship-name",
      label: "A named relationship can identify both people",
      weight: 2,
    });
  }
  if (types.has("event") && (types.has("date") || types.has("location"))) {
    factors.push({
      id: "combo-event",
      label: "A specific event with a date or place can be identifying",
      weight: 2,
    });
  }
  if (types.has("school") && types.has("date") && types.has("location")) {
    factors.push({
      id: "combo-school-year-city",
      label: "University, year, and city together can narrow identity",
      weight: 3,
    });
  }
  if ((types.has("employer") || types.has("organization")) && types.has("job_title") && types.has("event")) {
    factors.push({
      id: "combo-role-org-event",
      label: "Job title, organization, and a specific event can narrow identity",
      weight: 2,
    });
  }
  if (types.has("location") && types.has("event")) {
    factors.push({
      id: "combo-rare-achievement",
      label: "A place combined with a rare event or achievement can be identifying",
      weight: 2,
    });
  }

  return factors;
}
