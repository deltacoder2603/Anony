import {
  collectRegex,
  digitsOnly,
  luhnValid,
  nearbyText,
} from "@/lib/anonymize/detectors/helpers";
import type { RawDetection } from "@/lib/anonymize/types";

const ACCOUNT_CONTEXT = /\b(bank|account|a\/c|acct|salary|ifsc|beneficiary|credited|credit|neft|imps|rtgs)\b/;
const AADHAAR_CONTEXT = /\b(aadhaar|aadhar|uidai|uid)\b/;
const PHONE_CONTEXT = /\b(phone|mobile|call|whatsapp|tel)\b/;

function looksLikeCard(digits: string): boolean {
  return digits.length >= 13 && digits.length <= 19 && luhnValid(digits);
}

function looksLikePhone(digits: string): boolean {
  return (
    (digits.length === 10 && /^[6-9]/.test(digits)) ||
    (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2)))
  );
}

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
    /\b(?:bank\s+)?(?:account(?:\s+(?:number|no\.?))?|a\/c|acct)(?:\s+is)?[:\s#-]*\d(?:[\d\s-]{7,20}\d)\b/gi,
    "regex.bank_account",
    0.93,
  );

  collectRegex(matches, text, "ifsc", /\b[A-Z]{4}0[A-Z0-9]{6}\b/g, "regex.ifsc", 0.95);

  collectRegex(
    matches,
    text,
    "gstin",
    /\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/g,
    "regex.gstin",
    0.94,
    (value) => /^(0[1-9]|[1-2]\d|3[0-8]|97|99)[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value),
  );

  // Bare 9-18 digit sequences are bank accounts only with nearby financial context.
  // A 12-digit value is not treated as an account unless that context is present.
  collectRegex(
    matches,
    text,
    "bank_account",
    /\b\d{9,18}\b/g,
    "regex.bank_account.context",
    0.86,
    (value, start) => {
      const digits = digitsOnly(value);
      if (looksLikeCard(digits)) return false;
      const context = nearbyText(text, start, start + value.length, 40);
      if (AADHAAR_CONTEXT.test(context) && digits.length === 12) return false;
      if (PHONE_CONTEXT.test(context) && looksLikePhone(digits)) return false;
      return ACCOUNT_CONTEXT.test(context);
    },
  );

  collectRegex(
    matches,
    text,
    "bank_account",
    /\b(?:account|a\/c|acct|card|aadhaar)\s+(?:ending(?:\s+in)?|last(?:\s+\d)?\s+digits?)\s+\d{2,4}\b/gi,
    "regex.partial_identifier",
    0.82,
  );

  collectRegex(
    matches,
    text,
    "bank_account",
    /\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/g,
    "regex.bank_account.grouped",
    0.84,
    (value, start) => {
      const context = nearbyText(text, start, start + value.length, 40);
      return ACCOUNT_CONTEXT.test(context) && !AADHAAR_CONTEXT.test(context);
    },
  );

  collectRegex(
    matches,
    text,
    "amount",
    /(?:₹|rs\.?|inr|\$|usd)\s*[\d,]+(?:\.\d{1,2})?|\b(?:salary|ctc|package|emi|loan|paid|payment)\b[^.\n]{0,24}(?:₹|rs\.?|inr|\$)?\s*[\d,]{3,}/gi,
    "regex.amount",
    0.78,
    (value, start) => {
      const amount = value.match(/(?:₹|rs\.?|inr|\$|usd)?\s*[\d,]+(?:\.\d{1,2})?/i)?.[0]?.trim();
      if (!amount) return false;
      const amountStart = start + value.toLowerCase().indexOf(amount.toLowerCase());
      const before = text[amountStart - 1] ?? " ";
      const after = text[amountStart + amount.length] ?? " ";
      if (/[-A-Za-z0-9]/.test(before) || /[-A-Za-z]/.test(after)) return false;
      const context = nearbyText(text, start, start + value.length, 40);
      return /\b(salary|ctc|package|emi|loan|paid|payment|rupee|account|transfer|deducted)\b/.test(
        context,
      );
    },
  );

  return matches.map((match) => {
    if (match.type === "bank_account") {
      const partial = match.text.match(/\d{2,4}$/)?.[0];
      if (match.source === "regex.partial_identifier" && partial) {
        const start = match.start + match.text.lastIndexOf(partial);
        return { ...match, text: partial, start, end: start + partial.length };
      }
      const number = match.text.match(/\d(?:[\d\s-]{7,20}\d)/)?.[0];
      if (!number) return match;
      const start = match.start + match.text.lastIndexOf(number);
      return { ...match, text: number, start, end: start + number.length };
    }
    if (match.type !== "amount") return match;
    const amount = match.text.match(/(?:₹|rs\.?|inr|\$|usd)?\s*[\d,]+(?:\.\d{1,2})?/i)?.[0]?.trim();
    if (!amount) return match;
    const start = match.start + match.text.toLowerCase().indexOf(amount.toLowerCase());
    return { ...match, text: amount, start, end: start + amount.length };
  });
}
