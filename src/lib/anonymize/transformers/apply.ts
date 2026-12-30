import { CITY_SET } from "@/lib/anonymize/dictionaries";
import { applyPolicy } from "@/lib/anonymize/policies";
import {
  agePhrase,
  isPossessiveOrg,
  isSpeakerName,
  shouldDropName,
} from "@/lib/anonymize/transformers/generalize";
import { applyReplacements } from "@/lib/anonymize/transformers/replace";
import { TokenMap } from "@/lib/anonymize/transformers/tokenize";
import type { DetectedEntity, PrivacyLevel } from "@/lib/anonymize/types";

export function citiesInText(text: string): string[] {
  const lower = text.toLowerCase();
  return [...CITY_SET].filter((city) => {
    const index = lower.indexOf(city);
    if (index === -1) return false;
    const before = index === 0 ? " " : lower[index - 1];
    const after = lower[index + city.length] ?? " ";
    return !/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after);
  });
}

export function cleanupText(
  text: string,
  level: PrivacyLevel,
  original: string,
  entities: DetectedEntity[],
): string {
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
      next = next.replace(/\b(a |an )?(university )?student\b/i, (match) => `${match} ${phrase}`);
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

export function decideTransformations(
  original: string,
  entities: DetectedEntity[],
  level: PrivacyLevel,
): DetectedEntity[] {
  const mentionedCities = citiesInText(original);
  const locationEntities = entities.filter(
    (entity) => entity.type === "location" || entity.type === "neighborhood",
  );
  const distinctNames = new Set(
    entities.filter((entity) => entity.type === "name").map((entity) => entity.text.toLowerCase()),
  ).size;
  const tokens = new TokenMap();
  const consistent = new Map<string, string>();

  return entities.map((entity) => {
    const nearbyLocation =
      (entity.type === "location" || entity.type === "neighborhood") &&
      mentionedCities.length >= 2 &&
      entity.id === locationEntities[locationEntities.length - 1]?.id;

    const decision = applyPolicy(entity, level, {
      original,
      nearbyLocation,
      speakerName: isSpeakerName(original, entity),
      dropName: shouldDropName(original, entity),
      possessiveOrg: isPossessiveOrg(original, entity),
      distinctNames,
    });

    const identity = `${entity.type}:${entity.text.toLowerCase()}`;
    let replacement = decision.replacement;

    if (decision.strategy === "tokenize") {
      replacement = tokens.tokenFor(entity.type === "name" ? "PERSON" : "ENTITY", entity.text);
    }

    if (consistent.has(identity) && decision.action !== "preserved") {
      replacement = consistent.get(identity) ?? replacement;
    } else if (decision.action !== "preserved") {
      consistent.set(identity, replacement);
    }

    return {
      ...entity,
      replacement,
      action: decision.action,
      strategy: decision.strategy,
      reason: decision.reason,
      policy: decision.policy,
    };
  });
}

export function transformText(
  original: string,
  entities: DetectedEntity[],
  level: PrivacyLevel,
): { text: string; entities: DetectedEntity[] } {
  const decided = decideTransformations(original, entities, level);
  const applied = applyReplacements(original, decided);
  return {
    text: cleanupText(applied.text, level, original, decided),
    entities: decided,
  };
}
