import { clearPipelineCache, detectOnlyEntities, runPipeline } from "@/lib/anonymize/pipeline";
import type { AnonymizeOptions, AnonymizeResult, DetectedEntity } from "@/lib/anonymize/types";

export function anonymizePrompt(original: string, options: AnonymizeOptions): AnonymizeResult {
  return runPipeline(original, options);
}

export function detectOnly(original: string): DetectedEntity[] {
  return detectOnlyEntities(original);
}

export function clearAnonymizeCache() {
  clearPipelineCache();
}
