import { describe, expect, it } from "vitest";
import { scoreDetections } from "@/lib/anonymize/confidence/score";
import { detectEntities } from "@/lib/anonymize/detectors/index";
import { loadLocalNer } from "@/lib/anonymize/detectors/ner/local-ner";
import { anonymizePrompt } from "@/lib/anonymize/engine";
import { resolveEntities } from "@/lib/anonymize/resolution/resolver";
import { applyPolicy } from "@/lib/anonymize/policies";
import { EntityMap } from "@/lib/anonymize/operators/pseudonymize";
import { rewriteThirdPerson } from "@/lib/anonymize/third-person/index";
import { validateOutput } from "@/lib/anonymize/validators/validate-output";
import type { DetectedEntity } from "@/lib/anonymize/types";

describe("resolution", () => {
  it("keeps the higher-priority overlapping span", () => {
    const resolved = resolveEntities([
      {
        type: "name",
        text: "Aditi Sharma",
        start: 0,
        end: 12,
        confidence: 0.8,
        source: "dictionary.name",
        priority: 60,
      },
      {
        type: "email",
        text: "aditi@example.com",
        start: 16,
        end: 33,
        confidence: 0.97,
        source: "regex.email",
        priority: 100,
      },
      {
        type: "handle",
        text: "@example",
        start: 21,
        end: 29,
        confidence: 0.7,
        source: "regex.handle",
        priority: 58,
      },
    ]);

    expect(resolved.map((item) => item.type)).toEqual(["name", "email"]);
  });

  it("deduplicates the same span from two recognizers", () => {
    const resolved = resolveEntities([
      {
        type: "school",
        text: "IIT Delhi",
        start: 10,
        end: 19,
        confidence: 0.86,
        source: "pattern.school",
        priority: 80,
      },
      {
        type: "school",
        text: "IIT Delhi",
        start: 10,
        end: 19,
        confidence: 0.9,
        source: "dictionary.school",
        priority: 80,
      },
    ]);

    expect(resolved).toHaveLength(1);
    expect(resolved[0]?.source).toContain("dictionary.school");
  });
});

describe("confidence and policy", () => {
  it("boosts detections that recognizers agree on", () => {
    const scored = scoreDetections("IIT Delhi", [
      {
        type: "school",
        text: "IIT Delhi",
        start: 0,
        end: 9,
        confidence: 0.86,
        source: "pattern.school",
        priority: 80,
      },
      {
        type: "school",
        text: "IIT Delhi",
        start: 0,
        end: 9,
        confidence: 0.9,
        source: "dictionary.school",
        priority: 80,
      },
    ]);
    expect(scored[0]?.confidence).toBeGreaterThan(0.86);
  });

  it("preserves contextual details in low mode", () => {
    const entity: DetectedEntity = {
      id: "ent_1",
      type: "location",
      category: "location",
      text: "Kanpur",
      start: 0,
      end: 6,
      replacement: "Kanpur",
      action: "preserved",
      confidence: 0.9,
      source: "dictionary.city",
    };
    const decision = applyPolicy(
      entity,
      "low",
      {
        original: "Kanpur",
        nearbyLocation: false,
        speakerName: false,
        dropName: false,
        possessiveOrg: false,
        distinctNames: 0,
      },
      new EntityMap(),
    );
    expect(decision.action).toBe("preserved");
  });
});

describe("risk, validation, and optional NER", () => {
  it("flags combination risk without claiming a probability", () => {
    const result = anonymizePrompt(
      "I'm a 21-year-old computer science student at PSIT Kanpur and I work at Infosys.",
      { privacyLevel: "low" },
    );
    expect(result.risk.level).not.toBe("low");
    expect(result.risk.factors.length).toBeGreaterThan(0);
    expect(result.risk.disclaimer).toMatch(/does not measure the actual probability/i);
  });

  it("reports remaining direct PII instead of claiming success", () => {
    const validation = validateOutput("Please write to leftover@example.com", []);
    expect(validation.ok).toBe(false);
    expect(validation.remainingDirectPii).toContain("email");
  });

  it("falls back when no local NER model is bundled", async () => {
    const loaded = await loadLocalNer();
    expect(loaded.fallback).toBe(true);
    expect(await loaded.recognizer.recognize("Rahul lives in Pune")).toEqual([]);
  });

  it("keeps third-person rewriting optional and isolated", () => {
    const rewritten = rewriteThirdPerson("I need help with my resume.");
    expect(rewritten.applied).toBe(true);
    expect(rewritten.text.toLowerCase()).not.toMatch(/\bi\b/);
    const plain = anonymizePrompt("I need help with my resume.", { privacyLevel: "balanced" });
    expect(plain.anonymized).toContain("I need help");
  });

  it("detects IFSC and postal codes with context", () => {
    const detected = detectEntities("IFSC HDFC0001234 and PIN code 208001.");
    const types = detected.map((item) => item.type);
    expect(types).toContain("ifsc");
    expect(types).toContain("postal_code");
  });
});
