import {
  collectRegex,
  digitsOnly,
  luhnValid,
  nearbyText,
} from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

export function recognizeFinancial(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(
    matches,
    text,
    "upi",
    /\b[a-zA-Z0-9.\-_]{2,}@[a-zA-Z][a-zA-Z0-9]{1,}\b/g,
    "regex.upi",
    0.94,
    (value) => {
      const domain = value.split("@")[1] ?? "";
      return domain.length >= 2 && !domain.includes(".");
    },
  );

  collectRegex(
    matches,
    text,
    "credit_card",
    /\b(?:\d[ -]*?){13,19}\b/g,
    "regex.credit_card",
    0.96,
    (value) => {
      const digits = digitsOnly(value);
      return digits.length >= 13 && digits.length <= 19 && luhnValid(digits);
    },
  );

  collectRegex(
    matches,
    text,
    "bank_account",
    /\b(?:account(?: number)?|a\/c|acct)[:\s#-]*\d{9,18}\b/gi,
    "regex.bank_account",
    0.93,
  );

  collectRegex(matches, text, "ifsc", /\b[A-Z]{4}0[A-Z0-9]{6}\b/g, "regex.ifsc", 0.95);

  collectRegex(
    matches,
    text,
    "amount",
    /(?:₹|rs\.?|inr|\$|usd)\s*[\d,]+(?:\.\d{1,2})?|\b(?:salary|ctc|package|emi|loan|paid|payment)\b[^.\n]{0,24}(?:₹|rs\.?|inr|\$)?\s*[\d,]{3,}/gi,
    "regex.amount",
    0.78,
    (value, start) => {
      const context = nearbyText(text, start, start + value.length, 40);
      return /\b(salary|ctc|package|emi|loan|paid|payment|rupee|account|transfer|deducted)\b/.test(
        context,
      );
    },
  );

  return matches.map((match) => {
    if (match.type !== "amount") return match;
    const amount = match.text.match(/(?:₹|rs\.?|inr|\$|usd)?\s*[\d,]+(?:\.\d{1,2})?/i)?.[0]?.trim();
    if (!amount) return match;
    const start = match.start + match.text.toLowerCase().indexOf(amount.toLowerCase());
    return { ...match, text: match.text.slice(start - match.start, start - match.start + amount.length), start, end: start + amount.length };
  });
}
