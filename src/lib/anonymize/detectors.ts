import {
  CITY_SET,
  COUNTRY_SET,
  FIRST_NAME_SET,
  GENERIC_ORG_WORDS,
  LAST_NAME_SET,
  ORGANIZATION_SET,
  REGION_SET,
  SCHOOL_SET,
  STOP_WORDS,
} from "@/lib/anonymize/dictionaries";
import { CATEGORY_BY_TYPE, type DetectedEntity, type EntityType } from "@/lib/anonymize/types";

interface RawMatch {
  type: EntityType;
  text: string;
  start: number;
  end: number;
  priority: number;
}

const PRIORITY: Record<EntityType, number> = {
  email: 100,
  url: 95,
  upi: 94,
  credit_card: 93,
  aadhaar: 92,
  pan: 91,
  ssn: 90,
  phone: 89,
  ip: 88,
  bank_account: 87,
  address: 86,
  school: 80,
  employer: 78,
  organization: 76,
  location: 70,
  name: 60,
  handle: 58,
  age: 50,
  date: 48,
  relationship: 40,
  identifier: 30,
};

function luhnValid(digits: string): boolean {
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

function pushMatch(matches: RawMatch[], type: EntityType, text: string, start: number) {
  if (!text.trim()) return;
  matches.push({
    type,
    text,
    start,
    end: start + text.length,
    priority: PRIORITY[type],
  });
}

function collectRegex(
  matches: RawMatch[],
  text: string,
  type: EntityType,
  pattern: RegExp,
  validate?: (value: string) => boolean,
) {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  const regex = new RegExp(pattern.source, flags);
  for (const match of text.matchAll(regex)) {
    const value = match[0];
    const start = match.index ?? 0;
    if (validate && !validate(value)) continue;
    pushMatch(matches, type, value, start);
  }
}

function isWordBoundary(text: string, start: number, end: number): boolean {
  const before = start === 0 ? " " : text[start - 1];
  const after = end >= text.length ? " " : text[end];
  return !/[A-Za-z0-9_]/.test(before) && !/[A-Za-z0-9_]/.test(after);
}

function collectDictionary(
  matches: RawMatch[],
  text: string,
  type: EntityType,
  dictionary: Set<string>,
) {
  const lower = text.toLowerCase();
  const phrases = [...dictionary].sort((a, b) => b.length - a.length);

  for (const phrase of phrases) {
    let from = 0;
    while (from < lower.length) {
      const index = lower.indexOf(phrase, from);
      if (index === -1) break;
      const end = index + phrase.length;
      if (isWordBoundary(text, index, end)) {
        pushMatch(matches, type, text.slice(index, end), index);
      }
      from = index + 1;
    }
  }
}

function collectPatternNames(matches: RawMatch[], text: string) {
  const patterns = [
    /\b(?:my name is|i am|i'm|this is|call me)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
    /\b(?:mr|mrs|ms|miss|dr|prof)\.?\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/gi,
    /\b(?:named|called)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g,
  ];

  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      const value = match[1];
      if (!value) continue;
      const start = (match.index ?? 0) + match[0].lastIndexOf(value);
      const first = value.split(/\s+/)[0]?.toLowerCase() ?? "";
      if (STOP_WORDS.has(first)) continue;
      pushMatch(matches, "name", value, start);
    }
  }
}

function collectCapitalizedNames(matches: RawMatch[], text: string) {
  const pattern = /\b([A-Z][a-z]{1,20})(?:\s+([A-Z][a-z]{1,20}))?\b/g;
  for (const match of text.matchAll(pattern)) {
    const first = match[1];
    const last = match[2];
    const firstLower = first.toLowerCase();
    if (STOP_WORDS.has(firstLower)) continue;
    if (CITY_SET.has(firstLower) || SCHOOL_SET.has(firstLower) || ORGANIZATION_SET.has(firstLower)) {
      continue;
    }

    const start = match.index ?? 0;
    if (last) {
      const lastLower = last.toLowerCase();
      if (
        FIRST_NAME_SET.has(firstLower) ||
        LAST_NAME_SET.has(lastLower) ||
        FIRST_NAME_SET.has(lastLower)
      ) {
        pushMatch(matches, "name", `${first} ${last}`, start);
        continue;
      }
    }

    if (FIRST_NAME_SET.has(firstLower)) {
      pushMatch(matches, "name", first, start);
    }
  }
}

function collectSchools(matches: RawMatch[], text: string) {
  collectDictionary(matches, text, "school", SCHOOL_SET);
  collectRegex(
    matches,
    text,
    "school",
    /\b(?:[A-Z][A-Za-z.&'-]+\s+){0,4}(?:University|College|Institute(?: of Technology)?|School|Academy|Polytechnic)\b/g,
  );
  collectRegex(
    matches,
    text,
    "school",
    /\b(?:IIT|NIT|IIIT|IIM|BITS|AIIMS)\s+[A-Z][a-z]+\b/g,
  );
}

function collectOrganizations(matches: RawMatch[], text: string) {
  collectDictionary(matches, text, "organization", ORGANIZATION_SET);

  const employerPatterns = [
    /\b(?:work(?:ing)? at|employed (?:at|by)|intern(?:ing)? at|job at|role at)\s+([A-Z][A-Za-z0-9.&'-]*(?:\s+[A-Z][A-Za-z0-9.&'-]*){0,3})/g,
    /\b(?:my company|our company|the company)\s+([A-Z][A-Za-z0-9.&'-]*(?:\s+[A-Z][A-Za-z0-9.&'-]*){0,3})/g,
  ];

  for (const pattern of employerPatterns) {
    for (const match of text.matchAll(pattern)) {
      const value = match[1];
      if (!value) continue;
      if (GENERIC_ORG_WORDS.has(value.toLowerCase())) continue;
      const start = (match.index ?? 0) + match[0].lastIndexOf(value);
      pushMatch(matches, "employer", value, start);
    }
  }
}

function collectLocations(matches: RawMatch[], text: string) {
  collectDictionary(matches, text, "location", CITY_SET);
  collectDictionary(matches, text, "location", REGION_SET);
  collectDictionary(matches, text, "location", COUNTRY_SET);

  collectRegex(
    matches,
    text,
    "address",
    /\b\d{1,5}\s+[A-Z][A-Za-z0-9.'-]+(?:\s+[A-Z][A-Za-z0-9.'-]+){0,4}\s(?:Street|St|Road|Rd|Avenue|Ave|Lane|Ln|Boulevard|Blvd|Drive|Dr|Nagar|Colony|Marg)\b(?:,\s*[A-Z][a-z]+)?/g,
  );
}

function collectContextual(matches: RawMatch[], text: string) {
  collectRegex(matches, text, "age", /\b(?:[1-9]\d?)\s*(?:years?\s*old|yo|y\/o)\b/gi);
  collectRegex(matches, text, "age", /\b(?:[1-9]\d?)-year-old\b/gi);
  collectRegex(
    matches,
    text,
    "date",
    /\b(?:\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?)\b/g,
  );
  collectRegex(
    matches,
    text,
    "relationship",
    /\bmy (?:wife|husband|girlfriend|boyfriend|partner|fiancee|fiancée|mother|father|mom|dad|brother|sister|son|daughter)\b/gi,
  );
}

function resolveOverlaps(matches: RawMatch[]): RawMatch[] {
  const sorted = [...matches].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (b.end - b.start !== a.end - a.start) return b.end - b.start - (a.end - a.start);
    return b.priority - a.priority;
  });

  const chosen: RawMatch[] = [];
  for (const match of sorted) {
    const overlaps = chosen.some((existing) => match.start < existing.end && match.end > existing.start);
    if (!overlaps) chosen.push(match);
  }

  return chosen.sort((a, b) => a.start - b.start);
}

export function detectEntities(text: string): Omit<DetectedEntity, "replacement" | "action">[] {
  const matches: RawMatch[] = [];

  collectRegex(matches, text, "email", /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi);
  collectRegex(matches, text, "url", /\bhttps?:\/\/[^\s/$.?#].[^\s]*\b/gi);
  collectRegex(matches, text, "upi", /\b[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}\b/g);
  collectRegex(
    matches,
    text,
    "credit_card",
    /\b(?:\d[ -]*?){13,19}\b/g,
    (value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 13 && digits.length <= 19 && luhnValid(digits);
    },
  );
  collectRegex(matches, text, "aadhaar", /\b\d{4}\s?\d{4}\s?\d{4}\b/g, (value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length === 12 && !/^[01]/.test(digits);
  });
  collectRegex(matches, text, "pan", /\b[A-Z]{5}\d{4}[A-Z]\b/g);
  collectRegex(matches, text, "ssn", /\b\d{3}-\d{2}-\d{4}\b/g);
  collectRegex(
    matches,
    text,
    "phone",
    /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{2,4}\)?[\s-]?)?\d{3,4}[\s-]?\d{4}\b/g,
    (value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 13;
    },
  );
  collectRegex(
    matches,
    text,
    "ip",
    /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g,
  );
  collectRegex(
    matches,
    text,
    "bank_account",
    /\b(?:account(?: number)?|a\/c|acct)[:\s#-]*\d{9,18}\b/gi,
  );
  collectRegex(matches, text, "handle", /(^|[\s(])(@[A-Za-z0-9_]{2,30})\b/g);
  collectRegex(
    matches,
    text,
    "identifier",
    /\b(?:employee|student|roll)\s*id(?:\s+is)?[\s#:.-]*[A-Z0-9-]{4,}\b/gi,
  );
  collectRegex(matches, text, "identifier", /\b(?:id|identifier)[\s#:.-]+[A-Z0-9-]{4,}\b/gi);
  collectRegex(matches, text, "identifier", /\b[A-Z]{3,}\d{3,}\b/g);

  collectLocations(matches, text);
  collectSchools(matches, text);
  collectOrganizations(matches, text);
  collectPatternNames(matches, text);
  collectCapitalizedNames(matches, text);
  collectContextual(matches, text);

  const resolved = resolveOverlaps(matches).map((match) => {
    if (match.type === "handle") {
      const handle = match.text.trim();
      const start = match.start + match.text.indexOf(handle);
      return { ...match, text: handle, start, end: start + handle.length };
    }
    return match;
  });

  return resolveOverlaps(resolved).map((match, index) => ({
    id: `ent_${index + 1}`,
    type: match.type,
    category: CATEGORY_BY_TYPE[match.type],
    text: match.text,
    start: match.start,
    end: match.end,
  }));
}
