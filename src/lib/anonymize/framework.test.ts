import { describe, expect, it } from "vitest";
import { getDefaultRegistry, resetDefaultRegistry } from "@/lib/anonymize/core/registry";
import { anonymizePrompt, detectOnly } from "@/lib/anonymize/engine";
import { maskValue } from "@/lib/anonymize/operators/mask";
import { EntityMap } from "@/lib/anonymize/operators/pseudonymize";
import { redactValue } from "@/lib/anonymize/operators/redact";
import { replaceValue } from "@/lib/anonymize/operators/replace";
import { validateOutput } from "@/lib/anonymize/validators/validate-output";

describe("recognizer registry", () => {
  it("registers, disables, and re-enables recognizers", () => {
    resetDefaultRegistry();
    const registry = getDefaultRegistry();
    expect(registry.list().some((item) => item.name === "india-identifiers")).toBe(true);

    registry.disable("names");
    const withoutNames = registry.analyze("Rahul lives in Pune.");
    expect(withoutNames.some((item) => item.type === "name")).toBe(false);

    registry.enable("names");
    const withNames = registry.analyze("Rahul lives in Pune.");
    expect(withNames.some((item) => item.type === "name")).toBe(true);
    resetDefaultRegistry();
  });
});

describe("operators", () => {
  it("redacts, masks, replaces, and pseudonymizes independently", () => {
    expect(redactValue("email")).toBe("[EMAIL]");
    expect(maskValue("123456789012")).toBe("********9012");
    expect(replaceValue("name", "Rahul Sharma")).toMatch(/^[A-Z][a-z]+$/);
    const map = new EntityMap();
    expect(map.placeholderFor("PERSON", "Rahul")).toBe("[PERSON_1]");
    expect(map.placeholderFor("PERSON", "Rahul")).toBe("[PERSON_1]");
    expect(map.placeholderFor("PERSON", "Priya")).toBe("[PERSON_2]");
  });
});

describe("indian identifiers and hinglish", () => {
  it("detects Indian identity documents with context", () => {
    const detected = detectOnly(
      "My passport number is A1234567, voter ID is ABC1234567, driving licence is UP32 20190001234, and enrollment number 21BCS1042.",
    );
    const types = detected.map((item) => item.type);
    expect(types).toContain("passport");
    expect(types).toContain("voter_id");
    expect(types).toContain("driving_licence");
    expect(types).toContain("identifier");
  });

  it("detects mixed Hindi and English personal details", () => {
    const result = anonymizePrompt(
      "Mera naam Rahul Sharma hai. Mera mobile number 9876543210 hai. Mere father ka naam Rajesh hai. Main Prayagraj mein rehta hoon.",
      { privacyLevel: "balanced" },
    );
    expect(result.anonymized.toLowerCase()).not.toContain("rahul");
    expect(result.anonymized).not.toContain("9876543210");
    expect(result.anonymized.toLowerCase()).not.toContain("rajesh");
    expect(result.anonymized.toLowerCase()).not.toContain("prayagraj");
    expect(result.anonymized).toContain("Mera naam");
  });
});

describe("medical, overlap, and technical context", () => {
  it("detects medical registration details without swallowing nearby words", () => {
    const detected = detectOnly(
      "The patient registration number is HOSP-20491. Dr. Mehta diagnosed diabetes and prescribed metformin.",
    );
    expect(detected.some((item) => item.type === "medical_record" && item.text === "HOSP-20491")).toBe(true);
    expect(detected.some((item) => item.type === "name" && item.text === "Mehta")).toBe(true);
    expect(detected.some((item) => item.text.includes("diagnosed"))).toBe(false);
  });

  it("keeps stable placeholders for repeated people and separates similar names", () => {
    const repeated = anonymizePrompt("Rahul contacted Priya. Rahul later met Priya again.", {
      privacyLevel: "balanced",
    });
    expect(repeated.anonymized).toBe("[PERSON_1] contacted [PERSON_2]. [PERSON_1] later met [PERSON_2] again.");

    const similar = anonymizePrompt("Rahul Sharma met Rahul Verma.", { privacyLevel: "balanced" });
    expect(similar.anonymized).toContain("[PERSON_1]");
    expect(similar.anonymized).toContain("[PERSON_2]");
  });

  it("preserves technical terminology", () => {
    const prompt =
      "I worked at Microsoft for six months and built a FastAPI application with PostgreSQL, Redis, and Docker on AWS.";
    const result = anonymizePrompt(prompt, { privacyLevel: "balanced" });
    expect(result.anonymized).toContain("FastAPI");
    expect(result.anonymized).toContain("PostgreSQL");
    expect(result.anonymized).toContain("Redis");
    expect(result.anonymized).toContain("Docker");
    expect(result.anonymized).toContain("AWS");
    expect(result.anonymized).toContain("[ORGANIZATION_1]");
  });

  it("does not treat a bare 10-digit reference as a phone number", () => {
    const detected = detectOnly("I scored 9876543210 as a reference code.");
    expect(detected.some((item) => item.type === "phone")).toBe(false);
  });
});

describe("policies, overrides, and validation", () => {
  it("produces different results for low, balanced, and high", () => {
    const prompt = "I'm Srikant, a 22-year-old student at PSIT Kanpur. I'm looking for an internship in Lucknow.";
    const low = anonymizePrompt(prompt, { privacyLevel: "low" });
    const balanced = anonymizePrompt(prompt, { privacyLevel: "balanced" });
    const high = anonymizePrompt(prompt, { privacyLevel: "high" });
    expect(low.anonymized).toContain("PSIT");
    expect(balanced.anonymized).not.toContain("PSIT");
    expect(high.anonymized.toLowerCase()).toContain("university");
    expect(low.anonymized).not.toBe(balanced.anonymized);
    expect(balanced.anonymized).not.toBe(high.anonymized);
  });

  it("honors a per-entity preserve override", () => {
    const prompt = "Email me at aditi@example.com.";
    const detected = detectOnly(prompt);
    const email = detected.find((item) => item.type === "email");
    expect(email).toBeTruthy();
    const result = anonymizePrompt(prompt, {
      privacyLevel: "balanced",
      overrides: { [email!.id]: { operator: "preserve" } },
    });
    expect(result.anonymized).toContain("aditi@example.com");
  });

  it("never labels residual output as completely anonymous", () => {
    const clean = validateOutput("How do I reverse a linked list in Python?", []);
    expect(clean.statusLabel).toBe("No known residual identifiers detected.");
    expect(clean.statusLabel.toLowerCase()).not.toContain("completely anonymous");

    const dirty = validateOutput("Please write to leftover@example.com", []);
    expect(dirty.status).toBe("high_risk_identifier_detected");
    expect(dirty.statusLabel).toBe("High-risk identifier detected.");
  });

  it("handles empty, malformed, and long input", () => {
    expect(anonymizePrompt("", { privacyLevel: "balanced" }).anonymized).toBe("");
    expect(anonymizePrompt("@@@###", { privacyLevel: "high" }).anonymized.length).toBeGreaterThan(0);
    const long = `${"Please review this note. ".repeat(400)} Email me at aditi@example.com.`;
    const result = anonymizePrompt(long, { privacyLevel: "balanced" });
    expect(result.anonymized).not.toContain("aditi@example.com");
    expect(result.anonymized).toContain("Please review this note.");
  });
});
