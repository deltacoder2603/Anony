import { ENTITY_PRIORITY, type EntityType, type OperatorName, type RawDetection, type RiskCategory } from "@/lib/anonymize/types";

export interface DetectionResult {
  type: EntityType;
  text: string;
  start: number;
  end: number;
  confidence: number;
  source: string;
  recognizer: string;
  evidence: string[];
  explanation: string;
  recommendedOperator: OperatorName;
  riskCategory: RiskCategory;
  priority: number;
}

export interface Recognizer {
  name: string;
  supportedEntities: EntityType[];
  supportedLanguages: string[];
  contextKeywords: string[];
  enabled: boolean;
  recognize(text: string): DetectionResult[];
}

export interface RecognizerConfig {
  enabled?: boolean;
  minConfidence?: number;
}

const DIRECT = new Set<EntityType>([
  "name",
  "email",
  "phone",
  "address",
  "aadhaar",
  "pan",
  "passport",
  "voter_id",
  "driving_licence",
  "bank_account",
  "credit_card",
  "upi",
  "ifsc",
  "gstin",
  "medical_record",
  "identifier",
  "secret",
  "dob",
]);

export function riskCategoryFor(type: EntityType): RiskCategory {
  if (DIRECT.has(type)) return "direct";
  if (["location", "school", "employer", "organization", "hospital", "age", "job_title"].includes(type)) {
    return "quasi";
  }
  return "contextual";
}

export function recommendedOperatorFor(type: EntityType): OperatorName {
  if (DIRECT.has(type)) return "redact";
  if (["name", "organization", "employer", "school"].includes(type)) return "pseudonymize";
  if (["location", "neighborhood", "age", "date"].includes(type)) return "generalize";
  return "preserve";
}

export function toDetectionResult(
  detection: RawDetection,
  recognizer: string,
  explanation: string,
  evidence: string[] = [],
): DetectionResult {
  return {
    type: detection.type,
    text: detection.text,
    start: detection.start,
    end: detection.end,
    confidence: detection.confidence,
    source: detection.source,
    recognizer,
    evidence,
    explanation,
    recommendedOperator: detection.recommendedOperator ?? recommendedOperatorFor(detection.type),
    riskCategory: detection.riskCategory ?? riskCategoryFor(detection.type),
    priority: detection.priority || ENTITY_PRIORITY[detection.type],
  };
}

export function toRawDetection(result: DetectionResult): RawDetection {
  return {
    type: result.type,
    text: result.text,
    start: result.start,
    end: result.end,
    confidence: result.confidence,
    source: result.source,
    priority: result.priority,
    recognizer: result.recognizer,
    evidence: result.evidence,
    explanation: result.explanation,
    recommendedOperator: result.recommendedOperator,
    riskCategory: result.riskCategory,
  };
}

export abstract class BaseRecognizer implements Recognizer {
  abstract name: string;
  abstract supportedEntities: EntityType[];
  supportedLanguages = ["en", "hi"];
  contextKeywords: string[] = [];
  enabled = true;
  minConfidence = 0;

  abstract detect(text: string): RawDetection[];

  recognize(text: string): DetectionResult[] {
    if (!this.enabled) return [];
    return this.detect(text)
      .filter((item) => item.confidence >= this.minConfidence)
      .map((item) =>
        toDetectionResult(
          item,
          this.name,
          item.explanation ?? `${this.name} matched a ${item.type} span.`,
          item.evidence ?? [],
        ),
      );
  }
}
