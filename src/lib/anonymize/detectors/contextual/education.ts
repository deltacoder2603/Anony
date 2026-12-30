import { collectRegex } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeEducation(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(
    matches,
    text,
    "school",
    /\b(?:student|studying|study|enrolled|degree)\b[^.\n]{0,40}\b(?:at|from)\s+([A-Z][A-Za-z0-9&'-]*(?:\s+[A-Z][A-Za-z0-9&'-]*){0,3})/g,
    "contextual.education",
    0.74,
  );

  return matches.map((match) => {
    const captured = match.text.replace(/^.*\b(?:at|from)\s+/i, "");
    if (captured === match.text) return match;
    const start = match.start + match.text.length - captured.length;
    return { ...match, text: captured, start, end: start + captured.length };
  });
}
