import { CITY_SET } from "@/lib/anonymize/dictionaries";
import { EntityMap } from "@/lib/anonymize/operators/pseudonymize";
import { applyPolicy } from "@/lib/anonymize/policies";
import { agePhrase, isPossessiveOrg } from "@/lib/anonymize/transformers/generalize";
import { applyReplacements } from "@/lib/anonymize/transformers/replace";
import type { DetectedEntity, OperatorName, PrivacyLevel } from "@/lib/anonymize/types";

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
    .replace(/\s+\./g, ".")
    .replace(/[^\S\n]{2,}/g, " ")
    .replace(/\b(a|an)\s+a professional\b/gi, "$1 professional")
    .trim();

  const ageEntity = entities.find((entity) => entity.type === "age" && entity.action !== "preserved");
  if (ageEntity && level !== "low" && ageEntity.strategy === "generalize") {
    const phrase = agePhrase(ageEntity.text, level);
    if (phrase) {
      next = next.replace(/\b(a |an )?(university )?student\b/i, (match) => `${match} ${phrase}`);
    } else if (level === "high") {
      next = next.replace(/\b(a |an )?student\b/i, "an adult student");
    }
  }

  if (level !== "low") {
    next = next
      .replace(/\bstudent((?: in my [^,]+?)?) at (a |an |\[)/gi, "student$1 studying at $2")
      .replace(/\blooking for an internship in\b/gi, "looking for internship opportunities in");
  }

  if (/student at /i.test(original) && level === "balanced" && /\bstudent\b/i.test(next)) {
    if (!/\buniversity student\b/i.test(next)) {
      next = next.replace(/\bstudent\b/i, "university student");
    }
  }

  return next.replace(/[^\S\n]{2,}/g, " ").trim();
}

export function decideTransformations(
  original: string,
  entities: DetectedEntity[],
  level: PrivacyLevel,
  overrides: Record<string, { operator: OperatorName }> = {},
): DetectedEntity[] {
  const mentionedCities = citiesInText(original);
  const locationEntities = entities.filter(
    (entity) => entity.type === "location" || entity.type === "neighborhood",
  );
  const entityMap = new EntityMap();
  entityMap.setPersonNames(entities.filter((entity) => entity.type === "name").map((entity) => entity.text));
  entityMap.setOrganizationNames(
    entities
      .filter((entity) => ["organization", "employer", "school", "hospital"].includes(entity.type))
      .map((entity) => entity.text),
  );

  return entities.map((entity) => {
    const nearbyLocation =
      (entity.type === "location" || entity.type === "neighborhood") &&
      mentionedCities.length >= 2 &&
      entity.id === locationEntities[locationEntities.length - 1]?.id;

    const decision = applyPolicy(
      entity,
      level,
      {
        original,
        nearbyLocation,
        speakerName: false,
        dropName: false,
        possessiveOrg: isPossessiveOrg(original, entity),
        distinctNames: 0,
      },
      entityMap,
      overrides[entity.id]?.operator,
    );

    return {
      ...entity,
      replacement: decision.replacement,
      action: decision.action,
      strategy: decision.strategy,
      reason: decision.reason,
      policy: decision.policy,
      pseudonym: decision.strategy === "pseudonymize" ? decision.replacement : undefined,
    };
  });
}

export function transformText(
  original: string,
  entities: DetectedEntity[],
  level: PrivacyLevel,
  overrides: Record<string, { operator: OperatorName }> = {},
): { text: string; entities: DetectedEntity[] } {
  const decided = decideTransformations(original, entities, level, overrides);
  const applied = applyReplacements(original, decided);
  return {
    text: cleanupText(applied.text, level, original, decided),
    entities: decided,
  };
}
