import type {
  DetectedEntity,
  DetectionSummary,
  TransformationExplanation,
} from "@/lib/anonymize/types";

export function summarize(entities: DetectedEntity[]): DetectionSummary {
  return {
    personalIdentifiers: entities.filter((entity) => entity.category === "person"),
    locations: entities.filter((entity) => entity.category === "location"),
    organizations: entities.filter((entity) => entity.category === "organization"),
    contactDetails: entities.filter((entity) => entity.category === "contact"),
    financialIdentifiers: entities.filter((entity) => entity.category === "financial"),
    medicalIdentifiers: entities.filter((entity) => entity.category === "medical"),
    contextualIdentifiers: entities.filter(
      (entity) => entity.category === "contextual" || entity.category === "financial",
    ),
  };
}

export function explainTransformations(entities: DetectedEntity[]): TransformationExplanation[] {
  return entities
    .filter((entity) => entity.action !== "preserved")
    .map((entity) => ({
      id: entity.id,
      original: entity.text,
      replacement: entity.replacement || "(removed)",
      type: entity.type,
      action: entity.action,
      confidence: entity.confidence,
      source: entity.source,
      reason: entity.reason ?? "Transformed by the selected privacy policy.",
    }));
}
