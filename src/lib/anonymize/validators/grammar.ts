import type { ValidationIssue } from "@/lib/anonymize/types";

export function checkGrammar(output: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!output.trim()) {
    issues.push({
      code: "empty-output",
      severity: "error",
      message: "The anonymized prompt is empty.",
    });
  }

  if (/\s{3,}/.test(output) || /\s,/.test(output) || /,,/.test(output)) {
    issues.push({
      code: "broken-punctuation",
      severity: "warning",
      message: "The output still has awkward spacing or punctuation. Review it before sharing.",
    });
  }

  if (/\b(a a|an a|my a|I'm,|a someone)\b/i.test(output)) {
    issues.push({
      code: "grammar-damage",
      severity: "warning",
      message: "A replacement may have left a grammar gap. Edit the prompt if needed.",
    });
  }

  return issues;
}
