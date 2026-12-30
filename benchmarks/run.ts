import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anonymizePrompt, clearAnonymizeCache, detectOnly } from "../src/lib/anonymize/engine";
import type { PrivacyLevel } from "../src/lib/anonymize/types";
import { BENCHMARK_CASES, PERFORMANCE_SIZES } from "./dataset";
import {
  mean,
  missingIntent,
  percentile,
  remainingLeaks,
  scoreDetection,
} from "./metrics";

const LEVELS: PrivacyLevel[] = ["low", "balanced", "high"];
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function round(value: number, digits = 3): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function makePrompt(targetChars: number): string {
  const seed =
    "I'm Srikant, a 22-year-old student at PSIT Kanpur. I'm looking for an internship in Lucknow. ";
  let prompt = "";
  while (prompt.length < targetChars) prompt += seed;
  return prompt.slice(0, targetChars);
}

function runQuality() {
  const cases = BENCHMARK_CASES.map((item) => {
    const detected = detectOnly(item.prompt);
    const detection = scoreDetection(item.prompt, item.entities, detected);
    const modes = Object.fromEntries(
      LEVELS.map((level) => {
        const result = anonymizePrompt(item.prompt, { privacyLevel: level });
        return [
          level,
          {
            leaks: remainingLeaks(result.anonymized, item.leaks[level]),
            missingIntent: missingIntent(result.anonymized, item.intent),
            residualCount: result.validation.residualCount,
            validationStatus: result.validation.status,
            output: result.anonymized,
          },
        ];
      }),
    ) as Record<
      PrivacyLevel,
      {
        leaks: string[];
        missingIntent: string[];
        residualCount: number;
        validationStatus: string;
        output: string;
      }
    >;

    return {
      id: item.id,
      category: item.category,
      detection,
      modes,
    };
  });

  const positives = cases.filter((item) => item.category !== "Negative");
  const negatives = cases.filter((item) => item.category === "Negative");

  const micro = positives.reduce(
    (acc, item) => {
      acc.tp += item.detection.matchedDetections;
      acc.fp += item.detection.falsePositives.length;
      acc.fn += item.detection.missed.length;
      acc.expected += item.detection.truePositives + item.detection.missed.length;
      acc.recalled += item.detection.truePositives;
      return acc;
    },
    { tp: 0, fp: 0, fn: 0, expected: 0, recalled: 0 },
  );

  const precision = micro.tp + micro.fp === 0 ? 1 : micro.tp / (micro.tp + micro.fp);
  const recall = micro.expected === 0 ? 1 : micro.recalled / micro.expected;
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
  const exactSpanAccuracy =
    positives.length === 0
      ? 1
      : positives.reduce((sum, item) => sum + item.detection.exactSpanAccuracy, 0) / positives.length;
  const falsePositiveRate = micro.tp + micro.fp === 0 ? 0 : micro.fp / (micro.tp + micro.fp);
  const residualRates = Object.fromEntries(
    LEVELS.map((level) => {
      const residualCases = cases.filter((item) => item.modes[level].residualCount > 0).length;
      return [level, cases.length === 0 ? 0 : residualCases / cases.length];
    }),
  ) as Record<PrivacyLevel, number>;

  const leakRates = Object.fromEntries(
    LEVELS.map((level) => {
      const expected = BENCHMARK_CASES.reduce((sum, item) => sum + item.leaks[level].length, 0);
      const remaining = cases.reduce((sum, item) => sum + item.modes[level].leaks.length, 0);
      return [level, expected === 0 ? 0 : remaining / expected];
    }),
  ) as Record<PrivacyLevel, number>;

  const intentFailures = cases.flatMap((item) =>
    LEVELS.flatMap((level) =>
      item.modes[level].missingIntent.map((phrase) => `${item.id}/${level}:${phrase}`),
    ),
  );

  const negativeFalsePositives = negatives.flatMap((item) =>
    item.detection.falsePositives.map((text) => `${item.id}:${text}`),
  );

  return {
    cases,
    summary: {
      cases: BENCHMARK_CASES.length,
      positiveCases: positives.length,
      negativeCases: negatives.length,
      precision: round(precision),
      recall: round(recall),
      f1: round(f1),
      exactSpanAccuracy: round(exactSpanAccuracy),
      falsePositiveRate: round(falsePositiveRate),
      leakRate: {
        low: round(leakRates.low),
        balanced: round(leakRates.balanced),
        high: round(leakRates.high),
      },
      residualPiiRate: {
        low: round(residualRates.low),
        balanced: round(residualRates.balanced),
        high: round(residualRates.high),
      },
      intentFailures,
      negativeFalsePositives,
      semanticPreservation: cases.length === 0 ? 1 : round(1 - intentFailures.length / Math.max(1, cases.length * LEVELS.length)),
    },
  };
}

function runPerformance() {
  return PERFORMANCE_SIZES.map((size) => {
    const prompt = makePrompt(size.chars);
    for (let i = 0; i < 20; i += 1) {
      clearAnonymizeCache();
      anonymizePrompt(prompt, { privacyLevel: "balanced" });
    }

    const samples: number[] = [];
    const heapBefore = process.memoryUsage().heapUsed;
    for (let i = 0; i < 80; i += 1) {
      clearAnonymizeCache();
      const start = performance.now();
      anonymizePrompt(prompt, { privacyLevel: "balanced" });
      samples.push(performance.now() - start);
    }
    const heapAfter = process.memoryUsage().heapUsed;

    return {
      id: size.id,
      chars: prompt.length,
      iterations: samples.length,
      meanMs: round(mean(samples), 3),
      p50Ms: round(percentile(samples, 50), 3),
      p95Ms: round(percentile(samples, 95), 3),
      p99Ms: round(percentile(samples, 99), 3),
      heapDeltaMb: round((heapAfter - heapBefore) / (1024 * 1024), 3),
    };
  });
}

function renderMarkdown(report: ReturnType<typeof buildReport>): string {
  const quality = report.quality.summary;
  const lines = [
    "# Anony benchmark results",
    "",
    `Measured: ${report.measuredAt}`,
    `Runtime: Node ${report.node}`,
    "",
    "These numbers come from `npm run bench`. They describe the current local engine on this machine.",
    "",
    "## Detection quality",
    "",
    `- Cases: ${quality.cases} (${quality.positiveCases} labeled, ${quality.negativeCases} negative)`,
    `- Precision: ${quality.precision}`,
    `- Recall: ${quality.recall}`,
    `- F1: ${quality.f1}`,
    `- Exact-span accuracy: ${quality.exactSpanAccuracy}`,
    `- False-positive rate: ${quality.falsePositiveRate}`,
    "",
    "## Residual PII rate",
    "",
    "Share of cases whose post-anonymization validation still reported residual direct identifiers.",
    "",
    `- Low: ${quality.residualPiiRate.low}`,
    `- Balanced: ${quality.residualPiiRate.balanced}`,
    `- High: ${quality.residualPiiRate.high}`,
    "",
    "## Leak rate",
    "",
    "Share of labeled identifiers that still appear in the anonymized prompt.",
    "",
    `- Low: ${quality.leakRate.low}`,
    `- Balanced: ${quality.leakRate.balanced}`,
    `- High: ${quality.leakRate.high}`,
    "",
    "## Intent preservation",
    "",
    `- Semantic preservation: ${quality.semanticPreservation}`,
    quality.intentFailures.length === 0
      ? "All labeled intent phrases remained in the output."
      : quality.intentFailures.map((item) => `- ${item}`).join("\n"),
    "",
    "## Negative prompts",
    "",
    quality.negativeFalsePositives.length === 0
      ? "No identifiers were detected on the negative prompts."
      : quality.negativeFalsePositives.map((item) => `- ${item}`).join("\n"),
    "",
    "## Latency",
    "",
    "| Size | Chars | Mean ms | p50 ms | p95 ms | p99 ms | Heap delta MB |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...report.performance.map(
      (row) =>
        `| ${row.id} | ${row.chars} | ${row.meanMs} | ${row.p50Ms} | ${row.p95Ms} | ${row.p99Ms} | ${row.heapDeltaMb} |`,
    ),
    "",
    "## Microsoft Presidio comparison",
    "",
    report.presidio.available
      ? "Presidio was available in this environment. See the JSON report for the paired run."
      : `Presidio comparison was not run. ${report.presidio.reason}`,
    "",
    "## Limits",
    "",
    "- Confidence and risk scores are heuristic review aids, not calibrated probabilities.",
    "- Exact-span accuracy is stricter than overlap scoring and can miss a correct detection that covers a longer phrase.",
    "- A clean validation status means no known residual identifiers were found. It does not mean the text is anonymous.",
    "",
    "## Case notes",
    "",
    ...report.quality.cases.flatMap((item) => {
      const notes = [
        `### ${item.id}`,
        "",
        `- Detection F1: ${round(item.detection.f1)}`,
        `- Missed: ${item.detection.missed.join(", ") || "none"}`,
        `- Extra detections: ${item.detection.falsePositives.join(", ") || "none"}`,
        `- Balanced leaks: ${item.modes.balanced.leaks.join(", ") || "none"}`,
        "",
      ];
      return notes;
    }),
  ];

  return `${lines.join("\n")}\n`;
}

function presidioStatus() {
  return {
    available: false,
    reason:
      "The Python package presidio_analyzer is not installed in this environment, so no Presidio scores were measured or invented.",
  };
}

function buildReport() {
  return {
    measuredAt: new Date().toISOString(),
    node: process.version,
    machine: `${process.platform} ${process.arch}`,
    quality: runQuality(),
    performance: runPerformance(),
    presidio: presidioStatus(),
  };
}

const report = buildReport();
const markdown = renderMarkdown(report);

mkdirSync(resolve(ROOT, "docs"), { recursive: true });
writeFileSync(resolve(ROOT, "docs/BENCHMARK_RESULTS.md"), markdown);
writeFileSync(resolve(ROOT, "docs/benchmark-results.json"), `${JSON.stringify(report, null, 2)}\n`);

console.log(markdown);
