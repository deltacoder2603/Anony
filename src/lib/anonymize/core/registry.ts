import type { DetectionResult, Recognizer, RecognizerConfig } from "@/lib/anonymize/recognizers/base";
import { createDefaultRecognizers } from "@/lib/anonymize/recognizers/wrappers";
import { excludeTechnicalDetections } from "@/lib/anonymize/recognizers/technical-exclusions";

export class RecognizerRegistry {
  private readonly recognizers = new Map<string, Recognizer>();
  private readonly configs = new Map<string, RecognizerConfig>();

  register(recognizer: Recognizer) {
    this.recognizers.set(recognizer.name, recognizer);
  }

  enable(name: string) {
    const recognizer = this.recognizers.get(name);
    if (recognizer) recognizer.enabled = true;
  }

  disable(name: string) {
    const recognizer = this.recognizers.get(name);
    if (recognizer) recognizer.enabled = false;
  }

  configure(name: string, config: RecognizerConfig) {
    this.configs.set(name, { ...this.configs.get(name), ...config });
    if (config.enabled === false) this.disable(name);
    if (config.enabled === true) this.enable(name);
    const recognizer = this.recognizers.get(name) as Recognizer & { minConfidence?: number };
    if (recognizer && config.minConfidence !== undefined) {
      recognizer.minConfidence = config.minConfidence;
    }
  }

  list(): Array<{ name: string; enabled: boolean; entities: string[]; languages: string[] }> {
    return [...this.recognizers.values()].map((recognizer) => ({
      name: recognizer.name,
      enabled: recognizer.enabled,
      entities: recognizer.supportedEntities,
      languages: recognizer.supportedLanguages,
    }));
  }

  analyze(text: string): DetectionResult[] {
    const detections = [...this.recognizers.values()].flatMap((recognizer) => recognizer.recognize(text));
    return excludeTechnicalDetections(text, detections);
  }
}

export function createDefaultRegistry(): RecognizerRegistry {
  const registry = new RecognizerRegistry();
  for (const recognizer of createDefaultRecognizers()) {
    registry.register(recognizer);
  }
  return registry;
}

let defaultRegistry: RecognizerRegistry | null = null;

export function getDefaultRegistry(): RecognizerRegistry {
  if (!defaultRegistry) defaultRegistry = createDefaultRegistry();
  return defaultRegistry;
}

export function resetDefaultRegistry() {
  defaultRegistry = createDefaultRegistry();
}
