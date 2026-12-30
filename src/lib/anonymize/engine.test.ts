import { describe, expect, it } from "vitest";
import { anonymizePrompt, detectOnly } from "@/lib/anonymize/engine";
import { EXAMPLE_PROMPTS } from "@/lib/examples";

describe("anonymize engine", () => {
  it("generalizes the education example while preserving intent", () => {
    const original =
      "I'm Srikant, a 22-year-old student at PSIT Kanpur. I'm looking for an internship in Lucknow.";
    const result = anonymizePrompt(original, { privacyLevel: "balanced" });

    expect(result.anonymized.toLowerCase()).not.toContain("srikant");
    expect(result.anonymized.toLowerCase()).not.toContain("psit");
    expect(result.anonymized.toLowerCase()).not.toContain("kanpur");
    expect(result.anonymized.toLowerCase()).not.toContain("lucknow");
    expect(result.anonymized.toLowerCase()).toContain("internship");
    expect(result.summary.personalIdentifiers.length).toBeGreaterThan(0);
    expect(result.summary.locations.length).toBeGreaterThan(0);
    expect(result.summary.organizations.length).toBeGreaterThan(0);
  });

  it("removes direct identifiers in low privacy mode and keeps context", () => {
    const original = "I'm Srikant and my email is srikant@example.com. I study at PSIT Kanpur.";
    const result = anonymizePrompt(original, { privacyLevel: "low" });

    expect(result.anonymized).toContain("[Name]");
    expect(result.anonymized).toContain("[Email]");
    expect(result.anonymized).toContain("PSIT");
    expect(result.anonymized).toContain("Kanpur");
  });

  it("detects employment, contact, and organization details", () => {
    const prompt = EXAMPLE_PROMPTS.find((item) => item.id === "employment")!.prompt;
    const detected = detectOnly(prompt);
    const types = new Set(detected.map((entity) => entity.type));

    expect(types.has("organization") || types.has("employer")).toBe(true);
    expect(types.has("location")).toBe(true);
    expect(types.has("name")).toBe(true);
    expect(types.has("identifier")).toBe(true);

    const result = anonymizePrompt(prompt, { privacyLevel: "balanced" });
    expect(result.anonymized.toLowerCase()).not.toContain("infosys");
    expect(result.anonymized.toLowerCase()).not.toContain("rajesh");
    expect(result.anonymized.toLowerCase()).not.toContain("bengaluru");
    expect(result.anonymized.toLowerCase()).toContain("hr");
  });

  it("handles relationship prompts without dropping the request", () => {
    const prompt = EXAMPLE_PROMPTS.find((item) => item.id === "relationship")!.prompt;
    const result = anonymizePrompt(prompt, { privacyLevel: "high" });

    expect(result.anonymized.toLowerCase()).not.toContain("priya");
    expect(result.anonymized.toLowerCase()).not.toContain("pune");
    expect(result.anonymized.toLowerCase()).toContain("apologize");
  });

  it("removes financial and contact identifiers", () => {
    const prompt = EXAMPLE_PROMPTS.find((item) => item.id === "financial")!.prompt;
    const result = anonymizePrompt(prompt, { privacyLevel: "balanced" });

    expect(result.anonymized).not.toContain("9876543210");
    expect(result.anonymized).not.toContain("srikant.pandey@email.com");
    expect(result.anonymized).not.toContain("rahul.sharma@okaxis");
    expect(result.summary.contactDetails.length).toBeGreaterThan(0);
    expect(result.summary.contextualIdentifiers.length).toBeGreaterThan(0);
  });

  it("rewrites contractions when third-person mode is enabled", () => {
    const result = anonymizePrompt(
      "I'm a university student. I'm looking for internship opportunities in a city.",
      { privacyLevel: "balanced", thirdPerson: true },
    );

    expect(result.anonymized.toLowerCase()).not.toContain("i'm");
    expect(result.anonymized.toLowerCase()).toMatch(/person|they/);
  });

  it("optionally rewrites first-person workplace prompts", () => {
    const original =
      "I work at a startup and my manager is not giving me enough opportunities.";
    const result = anonymizePrompt(original, {
      privacyLevel: "balanced",
      thirdPerson: true,
    });

    expect(result.anonymized.toLowerCase()).toContain("manager");
    expect(result.anonymized.toLowerCase()).not.toMatch(/\bi work\b/);
    expect(result.thirdPerson).toBe(true);
  });

  it("does not invent detections for a generic prompt", () => {
    const result = anonymizePrompt("How do I reverse a linked list in Python?", {
      privacyLevel: "balanced",
    });

    expect(result.entities).toHaveLength(0);
    expect(result.anonymized).toBe("How do I reverse a linked list in Python?");
  });

  it("applies stronger generalization at high privacy", () => {
    const original =
      "I'm Srikant, a 22-year-old student at PSIT Kanpur. I'm looking for an internship in Lucknow.";
    const balanced = anonymizePrompt(original, { privacyLevel: "balanced" });
    const high = anonymizePrompt(original, { privacyLevel: "high" });

    expect(high.anonymized.toLowerCase()).toContain("university");
    expect(balanced.anonymized.toLowerCase()).toContain("engineering");
  });
});
