import { describe, expect, it } from "vitest";
import { anonymizePrompt, detectOnly } from "@/lib/anonymize/engine";
import { findRemainingSensitiveSpans } from "@/lib/anonymize/validators/pii-check";
import { validateOutput } from "@/lib/anonymize/validators/validate-output";

function balanced(prompt: string) {
  return anonymizePrompt(prompt, { privacyLevel: "balanced" });
}

describe("balanced medical and healthcare identifiers", () => {
  it("detects APH, CLN, and MED healthcare references", () => {
    const prompt =
      "Patient appointment ID APH-2026-00481, clinic registration CLN-2026-1234, and invoice MED-2026-00481.";
    const detected = detectOnly(prompt);
    expect(detected.some((item) => item.text === "APH-2026-00481" && item.type === "medical_record")).toBe(true);
    expect(detected.some((item) => item.text === "CLN-2026-1234" && item.type === "medical_record")).toBe(true);
    expect(detected.some((item) => item.text === "MED-2026-00481" && item.type === "medical_record")).toBe(true);
    const result = balanced(prompt);
    expect(result.anonymized).not.toContain("APH-2026-00481");
    expect(result.anonymized).not.toContain("CLN-2026-1234");
    expect(result.anonymized).not.toContain("MED-2026-00481");
  });
});

describe("balanced address spans", () => {
  it("redacts floors, towers, shops, conference rooms, and street-market combinations as complete spans", () => {
    const cases = [
      ["Meet me on the 4th floor of Lotus Tower.", ["4th floor", "Lotus Tower"]],
      ["The meeting is in Room 204 of Lotus Tower.", ["Room 204", "Lotus Tower"]],
      ["Tower B, 2nd Floor, Cyber City.", ["Tower B", "2nd Floor", "Cyber City"]],
      ["The shop number is Shop 18, Lajpat Market.", ["Shop 18", "Lajpat Market"]],
      ["The review is in Conference Room B, Cyber Hub.", ["Conference Room B", "Cyber Hub"]],
      ["Deliver to 12 MG Road Market, near the metro.", ["12 MG Road Market"]],
      ["Meet at Lotus Tower, Lucknow after lunch.", ["Lotus Tower", "Lucknow"]],
      ["My address is 22B, 3rd Floor, Orchid Tower, Sector 62, Noida.", ["22B", "Orchid Tower", "Noida"]],
    ] as const;

    for (const [prompt, leaks] of cases) {
      const result = balanced(prompt);
      for (const leak of leaks) {
        expect(result.anonymized.toLowerCase()).not.toContain(leak.toLowerCase());
      }
    }
  });
});

describe("balanced organization handling", () => {
  it("replaces complete legal names and later short forms without leftover suffixes", () => {
    const legal = balanced("I work at Apex Diagnostics Pvt. Ltd. in Pune.");
    expect(legal.anonymized).not.toMatch(/Apex|Diagnostics|Pvt|Ltd/i);
    expect(legal.anonymized).toContain("[ORGANIZATION_1]");

    const repeated = balanced("Apex Diagnostics Pvt. Ltd. billed Apex again.");
    expect(repeated.anonymized).toBe("[ORGANIZATION_1] billed [ORGANIZATION_1] again.");

    const clinic = balanced("Nova Care Labs Pvt. Ltd. hired Meera.");
    expect(clinic.anonymized).not.toMatch(/Nova|Labs|Pvt|Ltd/i);
    expect(clinic.anonymized).toContain("[PERSON_1]");
  });

  it("does not classify an organization as a person", () => {
    const detected = detectOnly("Please email the report to Apex Diagnostics.");
    expect(detected.some((item) => item.type === "name")).toBe(false);
    expect(detected.some((item) => item.type === "organization" && item.text === "Apex Diagnostics")).toBe(true);
    expect(balanced("Please email the report to Apex Diagnostics.").anonymized).toContain("[ORGANIZATION_1]");
  });

  it("keeps hospital suffixes and sentence punctuation with the organization span", () => {
    const hospital = balanced("Dr. Ananya Mehta at Apollo Hospitals.");
    expect(hospital.anonymized).not.toMatch(/Apollo|Hospitals/i);
    expect(hospital.anonymized).toMatch(/\[ORGANIZATION_1\]\.$/);

    const legal = balanced("Please send the report to Apex Diagnostics Pvt. Ltd.");
    expect(legal.anonymized).toBe("Please send the report to [ORGANIZATION_1].");

    const nextSentence = balanced(
      "I work at Apex Diagnostics Pvt. Ltd. Please email the report to Apex Diagnostics.",
    );
    expect(nextSentence.anonymized).toContain("[ORGANIZATION_1]. Please email the report");
    expect(nextSentence.anonymized).not.toMatch(/Apex|Diagnostics|Pvt|Ltd/i);
    expect(nextSentence.anonymized.match(/\[ORGANIZATION_1\]/g)?.length).toBe(2);
  });
});

describe("balanced placeholder consistency", () => {
  it("does not turn AWS-INV-2026-78421 into a nested medical placeholder", () => {
    const result = balanced("Please quote invoice AWS-INV-2026-78421 for the cloud bill.");
    expect(result.anonymized).toContain("AWS-INV-2026-78421");
    expect(result.anonymized).not.toContain("AWS-[MEDICAL]");
    expect(result.anonymized).not.toMatch(/\[[A-Z]+_\d*\[[A-Z]+/);
  });

  it("keeps stable person and organization mappings", () => {
    const result = balanced("Rahul Sharma from Infosys met Priya. Rahul later called Infosys.");
    expect(result.anonymized).toContain("[PERSON_1]");
    expect(result.anonymized).toContain("[PERSON_2]");
    expect(result.anonymized.match(/\[ORGANIZATION_1\]/g)?.length).toBe(2);
    expect(result.anonymized).not.toContain("Rahul");
    expect(result.anonymized).not.toContain("Infosys");
  });
});

describe("balanced residual validation", () => {
  it("reports leftover medical IDs, addresses, and organization fragments", () => {
    expect(findRemainingSensitiveSpans("Appointment CLN-2026-1234 remains.")).toEqual(
      expect.arrayContaining([expect.stringContaining("CLN-2026-1234")]),
    );
    expect(findRemainingSensitiveSpans("Meet at Lotus Tower tomorrow.")).toEqual(
      expect.arrayContaining([expect.stringContaining("Lotus Tower")]),
    );
    expect(findRemainingSensitiveSpans("The vendor is still listed as Pvt. Ltd.")).toEqual(
      expect.arrayContaining([expect.stringContaining("Pvt. Ltd")]),
    );
    expect(findRemainingSensitiveSpans("Meet at Tower B tomorrow.")).toEqual(
      expect.arrayContaining([expect.stringContaining("Tower B")]),
    );
    expect(findRemainingSensitiveSpans("Visit [ORGANIZATION_1] Hospitals tomorrow.")).toEqual(
      expect.arrayContaining([expect.stringContaining("Hospitals")]),
    );
    expect(findRemainingSensitiveSpans("I'm a founder based in a city building a privacy tool.")).toEqual([]);
  });

  it("does not claim success when a known identifier remains", () => {
    const clean = balanced("Email me at leftover@example.com.");
    expect(clean.anonymized).not.toContain("leftover@example.com");

    const unresolved = validateOutput("Patient ID APH-2026-00481 is still visible.", []);
    expect(unresolved.ok).toBe(false);
    expect(unresolved.status).not.toBe("no_known_residual_identifiers");
    expect(unresolved.remainingSpans.some((item) => item.includes("APH-2026-00481"))).toBe(true);
  });
});

describe("balanced technical preservation", () => {
  it("preserves versions, ports, API paths, functions, tables, and fictional IDs", () => {
    const prompt =
      "Use Python 3.12 and FastAPI 0.115. The service listens on port 8080, calls /v1/users, runs parse_invoice(), and writes billing_events. Fictional IDs USER_1001, TEST_987654 and ORDER_2026_0098 are placeholders. Project code ORION-17 uses MAX_RETRY=3.";
    const result = balanced(prompt);
    expect(result.anonymized).toContain("Python 3.12");
    expect(result.anonymized).toContain("FastAPI 0.115");
    expect(result.anonymized).toContain("8080");
    expect(result.anonymized).toContain("/v1/users");
    expect(result.anonymized).toContain("parse_invoice()");
    expect(result.anonymized).toContain("billing_events");
    expect(result.anonymized).toContain("USER_1001");
    expect(result.anonymized).toContain("TEST_987654");
    expect(result.anonymized).toContain("ORDER_2026_0098");
    expect(result.anonymized).toContain("ORION-17");
    expect(result.anonymized).toContain("MAX_RETRY=3");
  });
});

describe("high-mode grammar after generalization", () => {
  it("does not leave a doubled article when a job title is generalized", () => {
    const result = anonymizePrompt("I'm a founder based in Delhi building a privacy tool.", { privacyLevel: "high" });
    expect(result.anonymized).not.toMatch(/\ba a\b/i);
    expect(result.anonymized).toContain("professional");
  });
});
