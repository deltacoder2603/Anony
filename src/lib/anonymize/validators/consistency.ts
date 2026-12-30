import type { DetectedEntity, ValidationIssue } from "@/lib/anonymize/types";

export function checkConsistency(entities: DetectedEntity[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seen = new Map<string, string>();

  for (const entity of entities) {
    if (entity.action === "preserved") continue;
    const key = `${entity.type}:${entity.text.toLowerCase()}`;
    const previous = seen.get(key);
    if (previous && previous !== entity.replacement) {
      issues.push({
        code: "inconsistent-placeholder",
        severity: "warning",
        message: "The same detail was replaced in more than one way.",
      });
    }
    seen.set(key, entity.replacement);
  }

  if (entities.some((entity) => entity.action !== "preserved" && entity.replacement.includes("undefined"))) {
    issues.push({
      code: "malformed-replacement",
      severity: "error",
      message: "A replacement looks malformed.",
    });
  }

  return issues;
}
