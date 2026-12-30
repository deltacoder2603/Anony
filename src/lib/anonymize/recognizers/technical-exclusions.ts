export const TECHNICAL_TERMS = new Set([
  "python",
  "fastapi",
  "postgresql",
  "postgres",
  "redis",
  "docker",
  "aws",
  "http",
  "https",
  "json",
  "yaml",
  "typescript",
  "javascript",
  "react",
  "next.js",
  "nodejs",
  "node.js",
  "kubernetes",
  "linux",
  "nginx",
  "graphql",
  "mongodb",
  "sqlite",
  "git",
  "github",
  "api",
  "sdk",
  "css",
  "html",
  "sql",
]);

const VERSION = /\bv?\d+\.\d+(?:\.\d+)?\b/i;
const STATUS = /\b[1-5]\d{2}\b/;
const PORT = /\b(?:port\s+)?\d{2,5}\b/i;

const FICTIONAL_CONTEXT = /\b(fictional|dummy|sample|placeholder|fixture|test identifier)\b/;
const FICTIONAL_SKIP_TYPES = new Set([
  "identifier",
  "medical_record",
  "voter_id",
  "gstin",
  "passport",
  "driving_licence",
]);

export function isApiEndpoint(value: string): boolean {
  return (
    /https?:\/\/(?:api\.|localhost\b|127\.0\.0\.1)/i.test(value) ||
    /\/v\d+(?:\/|$)/i.test(value) ||
    /\/health(?:\/|$|\?)/i.test(value)
  );
}

export function isTechnicalSpan(text: string, start: number, end: number, type?: string): boolean {
  const value = text.slice(start, end).trim();
  const lower = value.toLowerCase();
  if (TECHNICAL_TERMS.has(lower)) return true;
  if (type !== "ip" && VERSION.test(value) && value.length <= 12) return true;

  const before = text.slice(Math.max(0, start - 16), start).toLowerCase();
  if (STATUS.test(value) && /\b(status|http|code)\b/.test(before)) return true;
  if (PORT.test(value) && /\bport\b/.test(before)) return true;
  if (/^\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=-]+$/.test(value)) return true;
  if (type === "url" && isApiEndpoint(value)) return true;
  if (/^[A-Z][A-Z0-9]*_[A-Z0-9_]+$/.test(value)) return true;
  if (/^[a-z][a-z0-9]*_[a-z0-9_]+$/.test(value)) return true;
  if (/^[A-Za-z_][A-Za-z0-9_]*\(\)$/.test(value)) return true;
  if (/^[A-Z][A-Z0-9]+-\d{1,4}$/.test(value) && /\b(project|config|code|build)\b/.test(text.slice(Math.max(0, start - 24), start).toLowerCase())) {
    return true;
  }
  if (/^\/api\/v\d+(?:\/[A-Za-z0-9._-]+)+$/.test(value)) return true;
  if (/^HTTP_[1-5]\d{2}$/.test(value)) return true;
  if (/^BUILD_\d+(?:\.\d+){1,3}$/.test(value)) return true;
  if (/^ports?$/i.test(before.trim()) && /^\d{2,5}$/.test(value)) return true;
  if (/^[a-f0-9]{7,40}$/i.test(value) && /\b(commit|sha|git|hash|revision)\b/.test(text.slice(Math.max(0, start - 24), start).toLowerCase())) {
    return true;
  }

  const nearby = text.slice(Math.max(0, start - 28), Math.min(text.length, end + 28)).toLowerCase();
  if (type && FICTIONAL_SKIP_TYPES.has(type) && FICTIONAL_CONTEXT.test(nearby)) return true;
  if (type === "ip" && /\b(fixture|example|documentation|sample)\b/.test(nearby)) return true;
  return false;
}

export function excludeTechnicalDetections<T extends { text: string; start: number; end: number; type: string }>(
  text: string,
  detections: T[],
): T[] {
  return detections.filter((detection) => {
    if (detection.type === "url" && isApiEndpoint(detection.text)) return false;
    if (["email", "url", "phone"].includes(detection.type)) return true;
    if (detection.type === "ip") {
      const nearby = text.slice(Math.max(0, detection.start - 28), Math.min(text.length, detection.end + 28)).toLowerCase();
      return !/\b(fixture|example|documentation|sample)\b/.test(nearby);
    }
    return !isTechnicalSpan(text, detection.start, detection.end, detection.type);
  });
}
