import {
  GENERIC_ORG_WORDS,
  HOSPITAL_SET,
  ORGANIZATION_SET,
  SCHOOL_SET,
} from "@/lib/anonymize/dictionaries";
import { collectDictionary, collectRegex } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeOrganizations(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectDictionary(matches, text, "school", SCHOOL_SET, "dictionary.school", 0.9);
  collectDictionary(matches, text, "organization", ORGANIZATION_SET, "dictionary.organization", 0.9);
  collectDictionary(matches, text, "hospital", HOSPITAL_SET, "dictionary.hospital", 0.88);

  collectRegex(
    matches,
    text,
    "school",
    /\b(?:[A-Z][A-Za-z&'-]+\s+){0,4}(?:University|College|Institute(?: of Technology)?|School|Academy|Polytechnic)\b/g,
    "pattern.school",
    0.86,
  );
  collectRegex(
    matches,
    text,
    "school",
    /\b(?:IIT|NIT|IIIT|IIM|BITS|AIIMS)\s+[A-Z][a-z]+\b/g,
    "pattern.school",
    0.92,
  );
  collectRegex(
    matches,
    text,
    "hospital",
    /\b(?:[A-Z][A-Za-z.&'-]+\s+){0,3}(?:Hospital|Clinic|Medical Centre|Medical Center)\b/g,
    "pattern.hospital",
    0.84,
  );
  collectRegex(
    matches,
    text,
    "organization",
    /\b(?:Ministry of [A-Z][A-Za-z]+|Government of [A-Z][A-Za-z]+)\b/g,
    "pattern.government",
    0.86,
  );

  const employerPatterns = [
    /\b(?:work(?:ing)? at|employed (?:at|by)|intern(?:ing)? at|job at|role at|offer from)\s+([A-Z][A-Za-z0-9&'-]*(?:\s+[A-Z][A-Za-z0-9&'-]*){0,3})/g,
    /\b(?:my company|our company|the company)\s+([A-Z][A-Za-z0-9&'-]*(?:\s+[A-Z][A-Za-z0-9&'-]*){0,3})/g,
  ];

  for (const pattern of employerPatterns) {
    for (const match of text.matchAll(pattern)) {
      const value = match[1];
      if (!value) continue;
      if (GENERIC_ORG_WORDS.has(value.toLowerCase())) continue;
      const start = (match.index ?? 0) + match[0].lastIndexOf(value);
      matches.push({
        type: "employer",
        text: value,
        start,
        end: start + value.length,
        confidence: 0.87,
        source: "pattern.employer",
        priority: 78,
      });
    }
  }

  return matches;
}
