import { ENTITY_PRIORITY, type EntityType, type RawDetection } from "@/lib/anonymize/types";

export function isWordBoundary(text: string, start: number, end: number): boolean {
  const before = start === 0 ? " " : text[start - 1];
  const after = end >= text.length ? " " : text[end];
  return !/[A-Za-z0-9_]/.test(before) && !/[A-Za-z0-9_]/.test(after);
}

export function pushDetection(
  matches: RawDetection[],
  type: EntityType,
  text: string,
  start: number,
  source: string,
  confidence: number,
) {
  if (!text.trim()) return;
  matches.push({
    type,
    text,
    start,
    end: start + text.length,
    confidence,
    source,
    priority: ENTITY_PRIORITY[type],
  });
}

export function collectRegex(
  matches: RawDetection[],
  text: string,
  type: EntityType,
  pattern: RegExp,
  source: string,
  confidence: number,
  validate?: (value: string, start: number) => boolean,
) {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  const regex = new RegExp(pattern.source, flags);
  for (const match of text.matchAll(regex)) {
    const value = match[0];
    const start = match.index ?? 0;
    if (validate && !validate(value, start)) continue;
    pushDetection(matches, type, value, start, source, confidence);
  }
}

export function collectDictionary(
  matches: RawDetection[],
  text: string,
  type: EntityType,
  dictionary: Set<string>,
  source: string,
  confidence: number,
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
        pushDetection(matches, type, text.slice(index, end), index, source, confidence);
      }
      from = index + 1;
    }
  }
}

export function nearbyText(text: string, start: number, end: number, radius = 28): string {
  return text.slice(Math.max(0, start - radius), Math.min(text.length, end + radius)).toLowerCase();
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function luhnValid(digits: string): boolean {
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
