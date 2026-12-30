import {
  CITY_SET,
  COUNTRY_SET,
  NEIGHBORHOOD_SET,
  REGION_SET,
} from "@/lib/anonymize/dictionaries";
import { collectDictionary, collectRegex } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeLocations(text: string): RawDetection[] {
  const matches: RawDetection[] = [];
  collectDictionary(matches, text, "location", CITY_SET, "dictionary.city", 0.88);
  collectDictionary(matches, text, "location", REGION_SET, "dictionary.region", 0.84);
  collectDictionary(matches, text, "location", COUNTRY_SET, "dictionary.country", 0.8);
  collectDictionary(matches, text, "neighborhood", NEIGHBORHOOD_SET, "dictionary.neighborhood", 0.82);

  // Postal-style "City, ST" is useful, but a bare capitalized word after "in"
  // is too noisy for prompts such as "in Python".
  collectRegex(
    matches,
    text,
    "location",
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?),\s*([A-Z]{2}|[A-Z][a-z]+)\b/g,
    "pattern.location",
    0.6,
    (value) => CITY_SET.has(value.split(",")[0]?.trim().toLowerCase() ?? ""),
  );

  return matches;
}
