import { detectEntities } from "@/lib/anonymize/detectors";
import { resolveEntities } from "@/lib/anonymize/resolution/resolver";
import { DIRECT_IDENTIFIER_TYPES } from "@/lib/anonymize/types";

const PLACEHOLDER = /^\[(?:Name|Email|Phone|URL|Handle|Address|Postal code|Financial ID|ID|IP address|REDACTED)\]$/;

export function findRemainingDirectPii(output: string): string[] {
  const resolved = resolveEntities(detectEntities(output));
  return resolved
    .filter((entity) => DIRECT_IDENTIFIER_TYPES.has(entity.type))
    .filter((entity) => !PLACEHOLDER.test(entity.text))
    .filter((entity) => entity.confidence >= 0.8)
    .map((entity) => entity.type);
}
