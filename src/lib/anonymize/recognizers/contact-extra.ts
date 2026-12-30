import { collectRegex, nearbyText } from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

function isDateLike(value: string): boolean {
  return /^(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:\s+\d{4})?)$/i.test(
    value.trim(),
  );
}

export function recognizeContactExtras(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(
    matches,
    text,
    "address",
    /\b(?:flat|apt|apartment)\s*(?:no\.?|number)?\s*[A-Z0-9-]{1,8}\b/gi,
    "contact.unit",
    0.8,
  );

  collectRegex(
    matches,
    text,
    "address",
    /\b(?:\d{1,2}(?:st|nd|rd|th)\s+floor|floor\s+\d{1,2})\b/gi,
    "contact.floor",
    0.86,
  );

  collectRegex(
    matches,
    text,
    "address",
    /\b(?:shop|showroom)\s*(?:no\.?|number)?\s*\d+[A-Z]?\b/gi,
    "contact.shop",
    0.86,
  );

  collectRegex(
    matches,
    text,
    "address",
    /\b(?:conference\s+)?room\s+[A-Z0-9]{1,8}\b/gi,
    "contact.room",
    0.84,
    (value, start) =>
      /conference/i.test(value) ||
      /\b(conference|meeting|office|floor|building|tower)\b/.test(nearbyText(text, start, start + value.length, 28)),
  );

  collectRegex(
    matches,
    text,
    "address",
    /\b[A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){0,2}\s+(?:Tower|Building|Apartments|Residency|Heights|Enclave|Plaza|Hub)\b/g,
    "contact.building",
    0.86,
  );

  collectRegex(
    matches,
    text,
    "address",
    /\b(?:Building|Tower|Block|Wing)\s+[A-Z0-9]+\b/g,
    "contact.building_code",
    0.82,
  );

  collectRegex(
    matches,
    text,
    "address",
    /\b[A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){0,3}\s+(?:Business|Tech|IT|Industrial|Office)\s+Park\b/g,
    "contact.business_park",
    0.88,
  );

  collectRegex(
    matches,
    text,
    "address",
    /\b(?:Office|Suite|Room|Flat|Unit)\s+(?:no\.?\s*)?(?:\d+[A-Za-z]?|[A-Z])\b/gi,
    "contact.office",
    0.84,
    (value, start) =>
      /^(?:office|suite|flat|unit)\b/i.test(value) ||
      /\b(office|suite|room|flat|unit|floor|building|park|meet|meeting)\b/.test(
        nearbyText(text, start, start + value.length, 28),
      ),
  );

  collectRegex(
    matches,
    text,
    "neighborhood",
    /\b[A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)?\s+(?:Market|Bazaar|Bazar)\b/g,
    "contact.market",
    0.84,
  );

  collectRegex(
    matches,
    text,
    "hostel",
    /\b(?:[A-Z][A-Za-z]+\s+){0,3}Hostel\b/g,
    "contact.hostel",
    0.82,
  );

  collectRegex(
    matches,
    text,
    "address",
    /\b(?:i live at|residing at|address is|my address(?:\s+is)?)\s+([^.\n]{8,80})/gi,
    "contact.live_at",
    0.78,
  );

  collectRegex(
    matches,
    text,
    "neighborhood",
    /\bSector\s+\d{1,3}\b/g,
    "contact.sector",
    0.84,
  );

  collectRegex(
    matches,
    text,
    "address",
    /\b\d{1,4}[A-Za-z]?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\b/g,
    "contact.partial_address",
    0.8,
    (value, start) => {
      const context = nearbyText(text, start, start + value.length, 36);
      return /\b(live|living|reside|address|courier|deliver|office|workplace|home|flat|house)\b/.test(context);
    },
  );

  collectRegex(
    matches,
    text,
    "neighborhood",
    /\b(?:office|workplace|work)\s+(?:is\s+)?(?:at|in|from)\s+(?:the\s+)?([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){0,2})\b/g,
    "contact.workplace",
    0.76,
  );

  return matches
    .map((match) => {
      if (match.source === "contact.workplace") {
        const captured = match.text
          .replace(/^(?:office|workplace|work)\s+(?:is\s+)?(?:at|in|from)\s+(?:the\s+)?/i, "")
          .replace(/\s+office$/i, "");
        const start = match.start + match.text.length - captured.length;
        return { ...match, text: captured, start, end: start + captured.length };
      }
      if (match.source !== "contact.live_at") return match;
      const captured = match.text.replace(/^(?:i live at|residing at|address is|my address(?:\s+is)?)\s+/i, "").trim();
      const start = match.start + match.text.toLowerCase().indexOf(captured.toLowerCase());
      return { ...match, text: captured, start, end: start + captured.length };
    })
    .filter((match) => {
      if (match.type !== "address") return true;
      const context = nearbyText(text, match.start, match.end, 20);
      return (
        match.text.length >= 4 &&
        !/\b(python|fastapi|docker)\b/.test(context) &&
        !isDateLike(match.text)
      );
    });
}
