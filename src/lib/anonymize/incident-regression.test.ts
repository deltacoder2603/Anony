import { describe, expect, it } from "vitest";
import { anonymizePrompt, detectOnly } from "@/lib/anonymize/engine";
import { findRemainingSensitiveSpans } from "@/lib/anonymize/validators/pii-check";
import { validateOutput } from "@/lib/anonymize/validators/validate-output";

const INCIDENT_REPORT = `Incident report — 12 March 2026

On 12/03/2026 at 14:32 IST, the payments API started returning HTTP 401 and HTTP 500.
Stack: Python 3.12.2, FastAPI 0.115.6, PostgreSQL 16.4.
Endpoint /api/v2/accounts/verify failed inside verify_customer_identity() while writing audit_events.
Build BUILD_2.4.1 was running on ports 3000 and 8080. One probe returned HTTP_404.

Employee NEX-EMP-2026-1842, Priya Nair, reported the outage from Meridian Business Park, Office 402, 4th Floor, 18 Residency Road, Bengaluru, PIN 560025.
A related case mentioned patient HSP-2026-00481, prescription RX-2026-1188, security ticket SEC-2026-00912, payment reference PAY-2026-004821, and invoice INV-2026-78421.

The following credentials were present in the logs:
API key sk_live_51NexAmpLeKeyDoNotUse1234567890
Secret key sk_test_51NexAmpLeTestKeyDoNotUse987654
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature
access_token=ya29.a0AfH6SMBxExampleAccessTokenValue123456
DATABASE_URL=postgres://admin:SuperSecretPass@db.internal:5432/billing
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY

The review meeting is in Conference Room B. Courier the badge to Flat 12B, Lotus Residency.
Fictional IDs USER_2026_001, TEST_ACCOUNT_100, and ORDER_2026_009 are placeholders.

Please draft the incident summary.`;

const TECHNICAL_VALUES = [
  "Python 3.12.2",
  "FastAPI 0.115.6",
  "PostgreSQL 16.4",
  "HTTP 401",
  "HTTP 500",
  "/api/v2/accounts/verify",
  "verify_customer_identity()",
  "audit_events",
  "USER_2026_001",
  "TEST_ACCOUNT_100",
  "ORDER_2026_009",
  "HTTP_404",
  "BUILD_2.4.1",
  "3000",
  "8080",
];

function balanced(prompt: string) {
  return anonymizePrompt(prompt, { privacyLevel: "balanced" });
}

describe("incident-report secret detection", () => {
  it("redacts API keys, tokens, and database credentials without needing a person", () => {
    const prompt =
      "Logs contained sk_live_51NexAmpLeKeyDoNotUse1234567890, sk_test_51NexAmpLeTestKeyDoNotUse987654, Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.payload.signature, and postgres://admin:SuperSecretPass@db.internal:5432/billing.";
    const detected = detectOnly(prompt);
    expect(detected.some((item) => item.type === "secret" && item.text.includes("sk_live_"))).toBe(true);
    expect(detected.some((item) => item.type === "secret" && item.text.includes("sk_test_"))).toBe(true);
    expect(detected.some((item) => item.type === "secret" && item.text.startsWith("Bearer "))).toBe(true);
    expect(detected.some((item) => item.type === "secret" && item.text.startsWith("postgres://"))).toBe(true);

    const result = balanced(prompt);
    expect(result.anonymized).not.toContain("sk_live_");
    expect(result.anonymized).not.toContain("sk_test_");
    expect(result.anonymized).not.toContain("Bearer ");
    expect(result.anonymized).not.toContain("SuperSecretPass");
    expect(result.anonymized).toContain("[SECRET]");
  });
});

describe("incident-report structured identifiers", () => {
  it("detects employee, patient, prescription, ticket, payment, and invoice references", () => {
    const detected = detectOnly(INCIDENT_REPORT);
    expect(detected.some((item) => item.text === "NEX-EMP-2026-1842" && item.type === "identifier")).toBe(true);
    expect(detected.some((item) => item.text === "HSP-2026-00481" && item.type === "medical_record")).toBe(true);
    expect(detected.some((item) => item.text === "RX-2026-1188" && item.type === "medical_record")).toBe(true);
    expect(detected.some((item) => item.text === "SEC-2026-00912" && item.type === "identifier")).toBe(true);
    expect(detected.some((item) => item.text === "PAY-2026-004821" && item.type === "identifier")).toBe(true);
    expect(detected.some((item) => item.text === "INV-2026-78421" && item.type === "identifier")).toBe(true);

    const result = balanced(INCIDENT_REPORT);
    for (const value of [
      "NEX-EMP-2026-1842",
      "HSP-2026-00481",
      "RX-2026-1188",
      "SEC-2026-00912",
      "PAY-2026-004821",
      "INV-2026-78421",
    ]) {
      expect(result.anonymized).not.toContain(value);
    }
    expect(result.anonymized).not.toContain("PAY-a specific amount");
  });

  it("does not treat a bare project-style code as an invoice without context", () => {
    const result = balanced("Project code ORION-17 uses MAX_RETRY=3.");
    expect(result.anonymized).toContain("ORION-17");
    expect(result.anonymized).toContain("MAX_RETRY=3");
  });
});

describe("incident-report address and entity resolution", () => {
  it("redacts the complete business-park address and does not classify it as a person", () => {
    const detected = detectOnly(INCIDENT_REPORT);
    expect(detected.some((item) => item.type === "name" && /Business Park|Meridian/i.test(item.text))).toBe(false);
    expect(
      detected.some(
        (item) =>
          item.type === "address" &&
          item.text.includes("Meridian Business Park") &&
          item.text.includes("Residency Road"),
      ),
    ).toBe(true);

    const result = balanced(INCIDENT_REPORT);
    expect(result.anonymized).not.toContain("Meridian");
    expect(result.anonymized).not.toContain("Business Park");
    expect(result.anonymized).not.toContain("Office 402");
    expect(result.anonymized).not.toContain("Residency Road");
    expect(result.anonymized).not.toContain("560025");
    expect(result.anonymized).toContain("[PERSON_1]");
    expect(result.anonymized).not.toMatch(/Meridian \[PERSON_/);
  });
});

describe("incident-report dates and span integrity", () => {
  it("classifies dates as dates rather than addresses", () => {
    const detected = detectOnly("The outage started on 12 March 2026 and continued on 12/03/2026.");
    expect(detected.some((item) => item.text === "12 March 2026" && item.type === "date")).toBe(true);
    expect(detected.some((item) => item.text === "12/03/2026" && item.type === "date")).toBe(true);
    expect(detected.some((item) => item.type === "address" && /12 March 2026|12\/03\/2026/.test(item.text))).toBe(
      false,
    );
  });

  it("preserves dates in low mode and generalizes them only when the policy says so", () => {
    const prompt = "The outage started on 12 March 2026.";
    expect(anonymizePrompt(prompt, { privacyLevel: "low" }).anonymized).toContain("12 March 2026");
    expect(balanced(prompt).anonymized).toContain("a specific date");
    expect(anonymizePrompt(prompt, { privacyLevel: "high" }).anonymized).toContain("a recent date");
  });

  it("does not corrupt placeholders inside structured identifiers", () => {
    const result = anonymizePrompt("Payment reference PAY-2026-004821 failed.", { privacyLevel: "high" });
    expect(result.anonymized).toContain("[ID]");
    expect(result.anonymized).not.toContain("PAY-");
    expect(result.anonymized).not.toMatch(/\[[A-Z]+_\d*\[[A-Z]+/);
  });
});

describe("incident-report residual scanner", () => {
  it("reports leftover credentials, structured IDs, contacts, locations, and medical IDs", () => {
    expect(findRemainingSensitiveSpans("API key sk_live_51NexAmpLeKeyDoNotUse1234567890 remains.")).toEqual(
      expect.arrayContaining([expect.stringContaining("sk_live_")]),
    );
    expect(findRemainingSensitiveSpans("Employee NEX-EMP-2026-1842 remains.")).toEqual(
      expect.arrayContaining([expect.stringContaining("NEX-EMP-2026-1842")]),
    );
    expect(findRemainingSensitiveSpans("Email leftover@example.com remains.")).toEqual(
      expect.arrayContaining([expect.stringContaining("leftover@example.com")]),
    );
    expect(findRemainingSensitiveSpans("Meet at Meridian Business Park tomorrow.")).toEqual(
      expect.arrayContaining([expect.stringContaining("Business Park")]),
    );
    expect(findRemainingSensitiveSpans("Patient HSP-2026-00481 remains.")).toEqual(
      expect.arrayContaining([expect.stringContaining("HSP-2026-00481")]),
    );
  });

  it("does not claim success when a known secret remains", () => {
    const unresolved = validateOutput("Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.payload.signature", []);
    expect(unresolved.ok).toBe(false);
    expect(unresolved.status).not.toBe("no_known_residual_identifiers");
    expect(unresolved.remainingSpans.some((item) => item.includes("Bearer") || item.includes("eyJ"))).toBe(true);
  });
});

describe("incident-report technical preservation", () => {
  it("leaves the listed technical values unchanged", () => {
    const result = balanced(INCIDENT_REPORT);
    for (const value of TECHNICAL_VALUES) {
      expect(result.anonymized).toContain(value);
    }
    expect(result.anonymized).toContain("incident summary");
    expect(result.validation.status).toBe("no_known_residual_identifiers");
    expect(detectOnly(result.anonymized).some((item) => item.type === "secret")).toBe(false);
    expect(result.risk.factors.some((factor) => factor.label.includes("secret remains"))).toBe(false);
  });
});
