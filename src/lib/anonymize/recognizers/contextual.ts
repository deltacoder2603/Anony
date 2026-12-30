import { collectRegex } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeContextualQuasiIds(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(
    matches,
    text,
    "date",
    /\b(?:graduat(?:ed|ion)|class of|batch of|passed out)\b[^.\n]{0,16}\b(?:19|20)\d{2}\b/gi,
    "contextual.graduation",
    0.78,
  );

  collectRegex(
    matches,
    text,
    "event",
    /\b(?:presented at|spoke at|attended)\s+[A-Z][A-Za-z0-9&' -]{3,40}\b/g,
    "contextual.conference",
    0.7,
  );

  collectRegex(
    matches,
    text,
    "identifier",
    /\b(?:username|user name|user id)\s*(?:is|:)?\s*@?[A-Za-z0-9._-]{3,}\b/gi,
    "contextual.username",
    0.86,
  );

  return matches;
}
