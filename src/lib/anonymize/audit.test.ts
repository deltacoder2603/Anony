import { describe, expect, it } from "vitest";
import { anonymizePrompt, detectOnly } from "@/lib/anonymize/engine";
import { canonicalPersonName } from "@/lib/anonymize/operators/pseudonymize";
import { findPartialIdentifiers, findRemainingDirectPii } from "@/lib/anonymize/validators/pii-check";

describe("audit regressions", () => {
  it("detects bank accounts when the label uses is, no., or nearby salary context", () => {
    const cases = [
      "My bank account is 123456789012.",
      "Account no. 123456789012",
      "Please credit 123456789012 to my salary account.",
      "My account number is 1234 5678 9012.",
    ];

    for (const prompt of cases) {
      const detected = detectOnly(prompt);
      expect(detected.some((item) => item.type === "bank_account")).toBe(true);
      const result = anonymizePrompt(prompt, { privacyLevel: "balanced" });
      expect(result.anonymized).not.toMatch(/1234[\s-]?5678[\s-]?9012/);
    }
  });

  it("does not classify every 12-digit number as a bank account", () => {
    const detected = detectOnly("The batch id is 123456789012.");
    expect(detected.some((item) => item.type === "bank_account")).toBe(false);
    expect(detected.some((item) => item.type === "aadhaar")).toBe(false);
  });

  it("treats grouped 12-digit values as bank accounts only with account context", () => {
    const account = detectOnly("My account number is 1234 5678 9012.");
    expect(account.some((item) => item.type === "bank_account")).toBe(true);
    expect(account.some((item) => item.type === "aadhaar")).toBe(false);

    const aadhaar = detectOnly("Aadhaar is 2345 6789 0123.");
    expect(aadhaar.some((item) => item.type === "aadhaar")).toBe(true);
  });

  it("detects legacy Indian voter ID formats", () => {
    const prompt = "My voter ID is UP/12/345/678901.";
    const detected = detectOnly(prompt);
    expect(detected.some((item) => item.type === "voter_id" && item.text === "UP/12/345/678901")).toBe(true);
    expect(anonymizePrompt(prompt, { privacyLevel: "low" }).anonymized).not.toContain("UP/12/345/678901");
  });

  it("detects GSTIN values without treating the inner PAN as a separate leak", () => {
    const prompt = "GSTIN 09ABCDE1234F1Z5 is registered to the firm. Another GSTIN is 27AAPFU0939F1ZV.";
    const detected = detectOnly(prompt);
    expect(detected.some((item) => item.type === "gstin" && item.text === "09ABCDE1234F1Z5")).toBe(true);
    expect(detected.some((item) => item.type === "gstin" && item.text === "27AAPFU0939F1ZV")).toBe(true);
    const result = anonymizePrompt(prompt, { privacyLevel: "balanced" });
    expect(result.anonymized).not.toContain("09ABCDE1234F1Z5");
    expect(result.anonymized).not.toContain("27AAPFU0939F1ZV");
    expect(result.anonymized).not.toContain("ABCDE1234F");
  });

  it("detects medical invoice identifiers", () => {
    const prompt = "The medical invoice identifier is MED-2026-00481.";
    const detected = detectOnly(prompt);
    expect(detected.some((item) => item.type === "medical_record" && item.text === "MED-2026-00481")).toBe(true);
    expect(anonymizePrompt(prompt, { privacyLevel: "balanced" }).anonymized).not.toContain("MED-2026-00481");
  });

  it("generalizes partial residential and workplace addresses", () => {
    const prompts = [
      "I live in Gomti Nagar, Lucknow.",
      "My office is at Sector 62, Noida.",
      "Please courier this to 14B Civil Lines.",
      "I work from the Cyber City office in Gurugram.",
    ];

    for (const prompt of prompts) {
      const result = anonymizePrompt(prompt, { privacyLevel: "balanced" });
      expect(result.anonymized.toLowerCase()).not.toContain("gomti nagar");
      expect(result.anonymized.toLowerCase()).not.toContain("sector 62");
      expect(result.anonymized.toLowerCase()).not.toContain("civil lines");
      expect(result.anonymized.toLowerCase()).not.toContain("cyber city");
    }
  });

  it("detects unknown names in reporting and family context", () => {
    const manager = anonymizePrompt("My reporting manager is Kavitha Menon.", { privacyLevel: "balanced" });
    expect(manager.anonymized).not.toContain("Kavitha");
    expect(manager.anonymized).not.toContain("Menon");

    const supervisor = anonymizePrompt("Please escalate this to my supervisor Meenakshi.", {
      privacyLevel: "balanced",
    });
    expect(supervisor.anonymized).not.toContain("Meenakshi");

    const family = anonymizePrompt("My father Harishchandra asked me to call.", { privacyLevel: "balanced" });
    expect(family.anonymized).not.toContain("Harishchandra");
  });

  it("links a later first name to one unique full name and keeps similar people separate", () => {
    const linked = anonymizePrompt("Rahul Sharma joined last year. Rahul now reports to Priya.", {
      privacyLevel: "balanced",
    });
    expect(linked.anonymized).toBe("[PERSON_1] joined last year. [PERSON_1] now reports to [PERSON_2].");

    const separate = anonymizePrompt("Rahul Sharma met Rahul Verma. Rahul arrived later.", {
      privacyLevel: "balanced",
    });
    expect(separate.anonymized).toContain("[PERSON_1]");
    expect(separate.anonymized).toContain("[PERSON_2]");
    expect(separate.anonymized).toContain("[PERSON_3]");
    expect(canonicalPersonName("Rahul", ["Rahul Sharma", "Rahul Verma", "Rahul"])).toBe("rahul");
  });

  it("flags partially exposed identifiers and leftover residual IDs", () => {
    expect(findPartialIdentifiers("The account ending in 9012 is still listed.")).toContain("partial-identifier");
    expect(findPartialIdentifiers("My bank account is [FINANCIAL]. The service listens on port 8080.")).not.toContain(
      "partial-identifier",
    );
    expect(findRemainingDirectPii("GSTIN 09ABCDE1234F1Z5 remains.")).toContain("gstin");
    expect(findRemainingDirectPii("Voter ID UP/12/345/678901 remains.")).toContain("voter_id");
    expect(findRemainingDirectPii("Invoice MED-2026-00481 remains.")).toContain("medical_record");
  });

  it("preserves technical values, API endpoints, and fictional identifier labels", () => {
    const technical = anonymizePrompt(
      "The service listens on port 8080, uses version 1.2.3, calls /v1/users, and checks https://api.example.com/health.",
      { privacyLevel: "balanced" },
    );
    expect(technical.anonymized).toContain("8080");
    expect(technical.anonymized).toContain("1.2.3");
    expect(technical.anonymized).toContain("/v1/users");
    expect(technical.anonymized).toContain("https://api.example.com/health");

    const fictional = detectOnly("This dummy identifier TESTID999 is only a placeholder.");
    expect(fictional.some((item) => item.text === "TESTID999")).toBe(false);
  });
});
