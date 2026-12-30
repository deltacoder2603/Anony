import type { NerLoadResult, NerRecognizer } from "@/lib/anonymize/detectors/ner/interface";
import type { RawDetection } from "@/lib/anonymize/types";

const FALLBACK: NerRecognizer = {
  id: "local-ner-fallback",
  ready: false,
  recognize(): RawDetection[] {
    return [];
  },
};

let cached: NerLoadResult | null = null;

/**
 * Optional local NER. No model is bundled, and no prompt is uploaded.
 * If a future compact model is added, load it here and fall back on failure.
 */
export async function loadLocalNer(): Promise<NerLoadResult> {
  if (cached) return cached;

  cached = {
    recognizer: FALLBACK,
    fallback: true,
    reason:
      "No local NER model is bundled. Detection uses regex, dictionary, and contextual recognizers.",
  };
  return cached;
}

export function getLocalNerStatus(): { available: boolean; reason: string } {
  return {
    available: false,
    reason:
      "Optional NER is not loaded. Anony stays on lightweight local recognizers so prompts never leave the browser.",
  };
}
