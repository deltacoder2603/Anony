import { JOB_TITLE_SET } from "@/lib/anonymize/dictionaries";
import { collectDictionary, collectRegex } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeEmployment(text: string): RawDetection[] {
  const matches: RawDetection[] = [];
  collectDictionary(matches, text, "job_title", JOB_TITLE_SET, "dictionary.job_title", 0.76);
  collectRegex(
    matches,
    text,
    "job_title",
    /\b(?:i(?:'m| am) a|working as a|role as a)\s+((?:software |backend |frontend |full stack |machine learning |data |product |engineering |hr |account |sales |project |devops )?((?:engineer|developer|manager|scientist|analyst|consultant|designer|founder|intern)))\b/gi,
    "contextual.employment",
    0.74,
  );

  return matches
    .map((match) => {
      if (match.source !== "contextual.employment") return match;
      const captured = match.text.replace(/^(?:i(?:'m| am) a|working as a|role as a)\s+/i, "");
      const start = match.start + match.text.length - captured.length;
      return { ...match, text: captured, start, end: start + captured.length };
    })
    .filter((match) => JOB_TITLE_SET.has(match.text.toLowerCase()) || match.source !== "contextual.employment");
}
