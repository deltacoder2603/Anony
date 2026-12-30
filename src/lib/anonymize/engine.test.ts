import { describe, expect, it } from "vitest";
import { anonymizePrompt, detectOnly } from "@/lib/anonymize/engine";
import { EXAMPLE_PROMPTS } from "@/lib/examples";
import type { PrivacyLevel } from "@/lib/anonymize/types";

const LEVELS: PrivacyLevel[] = ["low", "balanced", "high"];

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
    expect(result.anonymized).toContain("I'm looking");
    expect(result.summary.personalIdentifiers.length).toBeGreaterThan(0);
    expect(result.summary.locations.length).toBeGreaterThan(0);
    expect(result.summary.organizations.length).toBeGreaterThan(0);
    expect(result.risk.disclaimer).toMatch(/does not measure/i);
    expect(result.entities.every((entity) => entity.confidence > 0 && entity.source)).toBe(true);
  });

  it("removes direct identifiers in low privacy mode and keeps context", () => {
    const original = "I'm Srikant and my email is srikant@example.com. I study at PSIT Kanpur.";
    const result = anonymizePrompt(original, { privacyLevel: "low" });

    expect(result.anonymized).toContain("[NAME]");
    expect(result.anonymized).toContain("[EMAIL]");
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
    expect(result.summary.financialIdentifiers.length).toBeGreaterThan(0);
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
    expect(balanced.anonymized).toContain("[ORGANIZATION_1]");
    expect(balanced.anonymized.toLowerCase()).not.toContain("a someone");
  });
});

describe("direct PII", () => {
  const cases = [
    {
      prompt: "Call me at +91 98765 43210 tomorrow.",
      leak: "+91 98765 43210",
    },
    {
      prompt: "My Indian mobile is 98765 43210.",
      leak: "98765 43210",
    },
    {
      prompt: "Email me at aditi@example.com.",
      leak: "aditi@example.com",
    },
    {
      prompt: "My PAN is ABCDE1234F.",
      leak: "ABCDE1234F",
    },
    {
      prompt: "Aadhaar is 2345 6789 0123.",
      leak: "2345 6789 0123",
    },
    {
      prompt: "Account number 123456789012 belongs to me.",
      leak: "123456789012",
    },
    {
      prompt: "I live at 42 MG Road, Pune.",
      leak: "42 MG Road",
    },
  ];

  for (const item of cases) {
    for (const level of LEVELS) {
      it(`removes ${item.leak} in ${level} mode`, () => {
        const result = anonymizePrompt(item.prompt, { privacyLevel: level });
        expect(result.anonymized).not.toContain(item.leak);
        expect(result.validation.remainingDirectPii).toHaveLength(0);
      });
    }
  }
});

describe("difficult cases", () => {
  it("keeps the same replacement for a repeated name", () => {
    const result = anonymizePrompt("Priya called me. Later Priya sent the notes. Priya is waiting.", {
      privacyLevel: "balanced",
    });
    expect(result.anonymized.toLowerCase()).not.toContain("priya");
    const replacements = result.entities
      .filter((entity) => entity.type === "name")
      .map((entity) => entity.replacement);
    expect(new Set(replacements).size).toBe(1);
  });

  it("handles multiple people in one prompt", () => {
    const result = anonymizePrompt("Rahul met Aditi in Delhi after the interview.", {
      privacyLevel: "balanced",
    });
    expect(result.anonymized.toLowerCase()).not.toContain("rahul");
    expect(result.anonymized.toLowerCase()).not.toContain("aditi");
    expect(result.anonymized.toLowerCase()).not.toContain("delhi");
  });

  it("detects multi-word cities", () => {
    const detected = detectOnly("I moved from New Delhi to New York last year.");
    const texts = detected.map((entity) => entity.text.toLowerCase());
    expect(texts).toContain("new delhi");
    expect(texts).toContain("new york");
  });

  it("does not treat common question words as names", () => {
    const result = anonymizePrompt("Will you help me debug this function?", {
      privacyLevel: "balanced",
    });
    expect(result.anonymized).toBe("Will you help me debug this function?");
  });

  it("generalizes a possessive organization", () => {
    const result = anonymizePrompt("I need help writing to my HDFC bank about a failed transfer.", {
      privacyLevel: "balanced",
    });
    expect(result.anonymized.toLowerCase()).not.toContain("hdfc");
    expect(result.anonymized.toLowerCase()).toContain("bank");
  });

  it("still finds English identifiers in mixed Hindi and English", () => {
    const result = anonymizePrompt("मेरा email srikant.pandey@email.com है और phone 9876543210 है.", {
      privacyLevel: "low",
    });
    expect(result.anonymized).not.toContain("srikant.pandey@email.com");
    expect(result.anonymized).not.toContain("9876543210");
    expect(result.anonymized).toContain("मेरा");
  });

  it("does not treat ordinary exam scores as phone numbers", () => {
    const detected = detectOnly("I scored 98 in the exam and need a study plan.");
    expect(detected.some((entity) => entity.type === "phone")).toBe(false);
  });

  it("runs every example through all privacy modes", () => {
    for (const example of EXAMPLE_PROMPTS) {
      for (const level of LEVELS) {
        const result = anonymizePrompt(example.prompt, { privacyLevel: level });
        expect(result.anonymized.length).toBeGreaterThan(0);
        expect(result.privacyLevel).toBe(level);
        expect(result.explanations.length).toBeGreaterThan(0);
      }
    }
  });
});
