import { collectRegex } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeFinancialExtras(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(
    matches,
    text,
    "identifier",
    /\b(?:loan(?:\s+account)?|transaction|txn|utr|rrn)\s*(?:no\.?|number|id|ref(?:erence)?)?(?:\s+is)?[\s#:.-]*[A-Z0-9/-]*\d[A-Z0-9/-]{4,}\b/gi,
    "financial.reference",
    0.86,
  );

  return matches;
}
