import { CITY_SET } from "@/lib/anonymize/dictionaries";
import { detectEntities } from "@/lib/anonymize/detectors";
import {
  agePhrase,
  isPossessiveOrg,
  isSpeakerName,
  replacementFor,
  shouldDropName,
} from "@/lib/anonymize/generalize";
import { toThirdPerson } from "@/lib/anonymize/third-person";
import type {
  AnonymizeOptions,
  AnonymizeResult,
  DetectedEntity,
  DetectionSummary,
  PrivacyLevel,
} from "@/lib/anonymize/types";

function citiesInText(text: string): string[] {
  const lower = text.toLowerCase();
  return [...CITY_SET].filter((city) => {
    const index = lower.indexOf(city);
    if (index === -1) return false;
    const before = index === 0 ? " " : lower[index - 1];
    const after = lower[index + city.length] ?? " ";
    return !/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after);
  });
}

function cleanupText(text: string, level: PrivacyLevel, original: string, entities: DetectedEntity[]): string {
  let next = text
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+\./g, ".")
    .replace(/I'm,\s*/gi, "I'm ")
    .replace(/I am,\s*/gi, "I am ")
    .replace(/I'm\s+,/gi, "I'm")
    .replace(/\ba\s+,/gi, "a")
    .replace(/\s{2,}/g, " ")
    .replace(/\ba a\b/gi, "a")
    .replace(/\ban a\b/gi, "a")
    .replace(/\bmy a\b/gi, "my")
    .replace(/\bmy an\b/gi, "my")
    .trim();

  const ageEntity = entities.find((entity) => entity.type === "age");
  if (ageEntity && level !== "low") {
    const phrase = agePhrase(ageEntity.text, level);
    if (phrase) {
      next = next.replace(
        /\b(a |an )?(university )?student\b/i,
        (match) => `${match} ${phrase}`,
      );
    } else if (level === "high") {
      next = next.replace(/\b(a |an )?student\b/i, "an adult student");
    }
  }

  if (level !== "low") {
    next = next
      .replace(/\bstudent((?: in my [^,]+?)?) at (a |an )/gi, "student$1 studying at $2")
      .replace(/\blooking for an internship in\b/gi, "looking for internship opportunities in")
      .replace(/\blooking for a job in\b/gi, "looking for job opportunities in")
      .replace(/\bmanager\s+,/gi, "manager")
      .replace(/\bgirlfriend\s+,/gi, "girlfriend")
      .replace(/\s+,/g, ",");
  }

  if (/student at PSIT|student at /i.test(original) && /university student/i.test(next) === false) {
    if (level === "balanced" && /\bstudent\b/i.test(next) && !/\buniversity student\b/i.test(next)) {
      next = next.replace(/\bstudent\b/i, "university student");
    }
  }

  return next.replace(/\s{2,}/g, " ").replace(/\s+,/g, ",").trim();
}

function applyReplacements(
  original: string,
  entities: DetectedEntity[],
): { text: string; entities: DetectedEntity[] } {
  let cursor = 0;
  let output = "";
  const nextEntities: DetectedEntity[] = [];

  for (const entity of entities) {
    output += original.slice(cursor, entity.start);
    const replacementStart = output.length;
    output += entity.replacement;
    nextEntities.push({
      ...entity,
      start: replacementStart,
      end: replacementStart + entity.replacement.length,
    });
    cursor = entity.end;
  }

  output += original.slice(cursor);
  return { text: output, entities: nextEntities };
}

function summarize(entities: DetectedEntity[]): DetectionSummary {
  return {
    personalIdentifiers: entities.filter((entity) => entity.category === "person"),
    locations: entities.filter((entity) => entity.category === "location"),
    organizations: entities.filter((entity) => entity.category === "organization"),
    contactDetails: entities.filter((entity) => entity.category === "contact"),
    contextualIdentifiers: entities.filter(
      (entity) => entity.category === "contextual" || entity.category === "financial",
    ),
  };
}

export function anonymizePrompt(original: string, options: AnonymizeOptions): AnonymizeResult {
  const privacyLevel: PrivacyLevel = options.privacyLevel;
  const detected = detectEntities(original);
  const mentionedCities = citiesInText(original);
  const locationEntities = detected.filter((entity) => entity.type === "location");

  const entities: DetectedEntity[] = detected.map((entity) => {
    const nearbyLocation =
      entity.type === "location" &&
      mentionedCities.length >= 2 &&
      entity.id === locationEntities[locationEntities.length - 1]?.id;

    const decision = replacementFor(
      { ...entity, replacement: entity.text, action: "preserved" },
      privacyLevel,
      {
        nearbyLocation,
        speakerName: isSpeakerName(original, { ...entity, replacement: "", action: "preserved" }),
        dropName: shouldDropName(original, { ...entity, replacement: "", action: "preserved" }),
        possessiveOrg: isPossessiveOrg(original, { ...entity, replacement: "", action: "preserved" }),
      },
    );
    return { ...entity, ...decision };
  });

  const applied = applyReplacements(original, entities);
  let anonymized = cleanupText(applied.text, privacyLevel, original, entities);

  if (options.thirdPerson) {
    anonymized = toThirdPerson(anonymized);
  }

  const summaryEntities = [...entities];
  for (const city of mentionedCities) {
    if (
      summaryEntities.some(
        (entity) => entity.type === "location" && entity.text.toLowerCase() === city,
      )
    ) {
      continue;
    }
    const start = original.toLowerCase().indexOf(city);
    if (start === -1) continue;
    summaryEntities.push({
      id: `loc_${city}`,
      type: "location",
      category: "location",
      text: original.slice(start, start + city.length),
      start,
      end: start + city.length,
      replacement: privacyLevel === "low" ? original.slice(start, start + city.length) : "a city",
      action: privacyLevel === "low" ? "preserved" : "generalized",
    });
  }

  return {
    original,
    anonymized,
    entities,
    summary: summarize(summaryEntities),
    privacyLevel,
    thirdPerson: Boolean(options.thirdPerson),
  };
}

export function detectOnly(original: string): DetectedEntity[] {
  return detectEntities(original).map((entity) => ({
    ...entity,
    replacement: entity.text,
    action: "preserved",
  }));
}
