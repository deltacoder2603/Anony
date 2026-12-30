import { collectRegex, nearbyText, pushDetection } from "@/lib/anonymize/detectors/helpers";
import { isTechnicalSpan } from "@/lib/anonymize/recognizers/technical-exclusions";
import type { RawDetection } from "@/lib/anonymize/types";

const SECRET_CONTEXT =
  /\b(api[\s_-]?key|secret[\s_-]?key|secret|bearer|access[\s_-]?token|refresh[\s_-]?token|session[\s_-]?token|auth(?:orization)?|password|passwd|pwd|credential|private[\s_-]?key|connection string|database url|webhook[\s_-]?secret|aws[_-]?secret|aws[_-]?access|client[_-]?secret)\b/i;

const PREFIX_SECRET =
  /\b(?:(?:sk|pk|rk)_(?:live|test|prod)_[A-Za-z0-9]{8,}|AKIA[A-Z0-9]{16}|ASIA[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|glpat-[A-Za-z0-9_-]{16,}|ya29\.[A-Za-z0-9._-]{16,}|AIza[A-Za-z0-9_-]{20,}|whsec_[A-Za-z0-9]{16,}|sess_[A-Za-z0-9_-]{16,}|1\/\/[A-Za-z0-9._-]{16,})\b/g;

const JWT = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;
const BEARER = /\bBearer\s+[A-Za-z0-9\-._~+/=]{16,}/gi;
const DB_URL = /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|rediss|amqp):\/\/[^\s]+/gi;
const PRIVATE_KEY =
  /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g;
const LABELED_SECRET =
  /\b(?:AWS_SECRET_ACCESS_KEY|AWS_ACCESS_KEY_ID|API_KEY|SECRET_KEY|ACCESS_TOKEN|REFRESH_TOKEN|SESSION_TOKEN|DATABASE_URL|DB_PASSWORD|CLIENT_SECRET|WEBHOOK_SECRET|PASSWORD|PASSWD|PWD)\s*[=:]\s*([^\s]+)/gi;
const CONTEXT_TOKEN = /\b[A-Za-z0-9+/=_-]{20,}\b/g;
const GIT_HASH = /^[a-f0-9]{7,40}$/i;

export function shannonEntropy(value: string): number {
  if (!value) return 0;
  const counts = new Map<string, number>();
  for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1);
  let entropy = 0;
  for (const count of counts.values()) {
    const probability = count / value.length;
    entropy -= probability * Math.log2(probability);
  }
  return entropy;
}

function looksLikeSecret(value: string): boolean {
  if (value.length < 20) return false;
  if (GIT_HASH.test(value)) return false;
  const classes = [/[a-z]/.test(value), /[A-Z]/.test(value), /\d/.test(value), /[^A-Za-z0-9]/.test(value)].filter(
    Boolean,
  ).length;
  return classes >= 2 && shannonEntropy(value) >= 3.4;
}

const PLACEHOLDER = /^\[[A-Z0-9_]+\]$/;

function pushSecret(matches: RawDetection[], text: string, value: string, start: number, source: string, confidence: number) {
  if (!value || PLACEHOLDER.test(value) || isTechnicalSpan(text, start, start + value.length, "secret")) return;
  pushDetection(matches, "secret", value, start, source, confidence);
  const match = matches[matches.length - 1];
  if (match) match.priority = 101;
}

export function recognizeSecrets(text: string): RawDetection[] {
  const matches: RawDetection[] = [];

  collectRegex(matches, text, "secret", PREFIX_SECRET, "secret.prefix", 0.96);
  collectRegex(matches, text, "secret", JWT, "secret.jwt", 0.95);
  collectRegex(matches, text, "secret", BEARER, "secret.bearer", 0.95, (value) => value.trim().length >= 24);
  collectRegex(matches, text, "secret", DB_URL, "secret.database_url", 0.96);
  collectRegex(matches, text, "secret", PRIVATE_KEY, "secret.private_key", 0.98);

  for (const match of text.matchAll(LABELED_SECRET)) {
    const value = match[1];
    if (!value) continue;
    const start = (match.index ?? 0) + match[0].lastIndexOf(value);
    pushSecret(matches, text, value, start, "secret.labeled", 0.94);
  }

  for (const match of text.matchAll(CONTEXT_TOKEN)) {
    const value = match[0];
    const start = match.index ?? 0;
    if (!looksLikeSecret(value)) continue;
    if (!SECRET_CONTEXT.test(nearbyText(text, start, start + value.length, 40))) continue;
    if (matches.some((item) => item.start <= start && item.end >= start + value.length)) continue;
    pushSecret(matches, text, value, start, "secret.entropy", 0.88);
  }

  return matches
    .map((match) => {
      if (match.source === "secret.private_key") {
        match.priority = 101;
        return match;
      }
      const trimmed = match.text.replace(/[.,;:]+$/g, "");
      match.text = trimmed;
      match.end = match.start + trimmed.length;
      match.priority = 101;
      return match;
    })
    .filter((match) => match.text.length > 0 && !PLACEHOLDER.test(match.text));
}
