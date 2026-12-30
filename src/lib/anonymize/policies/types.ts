import type {
  DetectedEntity,
  EntityAction,
  PrivacyLevel,
  TransformationStrategy,
} from "@/lib/anonymize/types";

export interface PolicyContext {
  original: string;
  nearbyLocation: boolean;
  speakerName: boolean;
  dropName: boolean;
  possessiveOrg: boolean;
  distinctNames: number;
}

export interface PolicyDecision {
  replacement: string;
  action: EntityAction;
  strategy: TransformationStrategy;
  reason: string;
  policy: PrivacyLevel;
}

export type PolicyFn = (entity: DetectedEntity, context: PolicyContext) => PolicyDecision;
