import { describe, expect, it } from "vitest";
import { anonymizePrompt, detectOnly } from "@/lib/anonymize/engine";
import { findRemainingSensitiveSpans } from "@/lib/anonymize/validators/pii-check";
import { validateOutput } from "@/lib/anonymize/validators/validate-output";

function run(prompt: string, privacyLevel: "low" | "balanced" | "high" = "balanced") {
  return anonymizePrompt(prompt, { privacyLevel });
}

describe("previous regression scenarios", () => {
  it("still covers audit, balanced, and incident-report failures", () => {
    expect(run("My bank account is 123456789012.").anonymized).not.toContain("123456789012");
    expect(run("Patient appointment ID APH-2026-00481.").anonymized).not.toContain("APH-2026-00481");
    expect(run("Meet me at Meridian Business Park, Office 402.").anonymized).not.toContain("Meridian");
    expect(detectOnly("Meet me at Meridian Business Park.").some((item) => item.type === "name")).toBe(false);
    expect(run("API key sk_live_51NexAmpLeKeyDoNotUse1234567890").anonymized).not.toContain("sk_live_");
  });
});

describe("structured identifiers", () => {
  it("detects CIN, legal, tax, audit, payment, insurance, and medical references as complete spans", () => {
    const prompt =
      "CIN U72900KA2015PTC082911, employee NEX-EMP-2026-0194, patient HSP-2026-77192, prescription RX-2026-8821, case CIV-2026-009821, tax filing ITR-2026-77182, audit AUD-2026-0042, payment PAY-2026-000918, policy POL-2026-44120, claim CLM-2026-11882.";
    const detected = detectOnly(prompt);
    for (const value of [
      "U72900KA2015PTC082911",
      "NEX-EMP-2026-0194",
      "HSP-2026-77192",
      "RX-2026-8821",
      "CIV-2026-009821",
      "ITR-2026-77182",
      "AUD-2026-0042",
      "PAY-2026-000918",
      "POL-2026-44120",
      "CLM-2026-11882",
    ]) {
      expect(detected.some((item) => item.text === value)).toBe(true);
    }
    expect(detected.find((item) => item.text === "CIV-2026-009821")?.type).toBe("identifier");

    const result = run(prompt);
    expect(result.anonymized).not.toContain("U72900KA2015PTC082911");
    expect(result.anonymized).not.toContain("CIV-2026-009821");
    expect(result.anonymized).not.toContain("POL-2026-44120");
    expect(result.validation.status).toBe("no_known_residual_identifiers");
  });

  it("keeps identifier suffixes inside the same span", () => {
    const result = run("Employee ID NEX-EMP-2026-0194-A and invoice INV-2026-78421/B.");
    expect(result.anonymized).not.toContain("NEX-EMP-2026-0194");
    expect(result.anonymized).not.toContain("-A");
    expect(result.anonymized).not.toContain("/B");
    expect(result.anonymized).not.toMatch(/\[ID\][-/]/);
  });

  it("does not treat a bare project code as a structured identifier", () => {
    const result = run("Project code ORION-17 uses MAX_RETRY=3.");
    expect(result.anonymized).toContain("ORION-17");
    expect(result.anonymized).toContain("MAX_RETRY=3");
  });
});

describe("credentials", () => {
  it("redacts API keys, refresh tokens, passwords, webhook secrets, session tokens, and private keys", () => {
    const prompt = `API key sk_test_51AbCdEfGh123456789
refresh_token=1//0gExampleRefreshTokenValue1234567890
password=SuperSecretPass!
webhook_secret=whsec_51ExampleWebhookSecretValue123
session_token=sess_51ExampleSessionTokenValue123456
-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC7
-----END PRIVATE KEY-----`;
    const result = run(prompt);
    expect(result.anonymized).not.toContain("sk_test_51AbCdEfGh123456789");
    expect(result.anonymized).not.toContain("1//0gExampleRefreshTokenValue1234567890");
    expect(result.anonymized).not.toContain("SuperSecretPass");
    expect(result.anonymized).not.toContain("!");
    expect(result.anonymized).not.toContain("whsec_");
    expect(result.anonymized).not.toContain("sess_");
    expect(result.anonymized).not.toContain("BEGIN PRIVATE KEY");
    expect(result.anonymized).not.toContain("MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC7");
    expect(result.anonymized).toContain("[SECRET]");
  });

  it("does not classify git hashes, ports, or API routes as credentials", () => {
    const prompt =
      "Commit a1b2c3d4e5f678901234567890abcdef12345678 failed on port 8080 at /api/v2/accounts/verify.";
    const detected = detectOnly(prompt);
    expect(detected.some((item) => item.type === "secret")).toBe(false);
    const result = run(prompt);
    expect(result.anonymized).toContain("a1b2c3d4e5f678901234567890abcdef12345678");
    expect(result.anonymized).toContain("8080");
    expect(result.anonymized).toContain("/api/v2/accounts/verify");
  });

  it("still detects private infrastructure IPs and preserves documented fixture IPs", () => {
    expect(detectOnly("Our service at 10.0.4.18 started failing after a deploy.").some((item) => item.text === "10.0.4.18")).toBe(
      true,
    );
    expect(run("Our service at 10.0.4.18 started failing after a deploy.").anonymized).not.toContain("10.0.4.18");
    expect(run("The documentation fixture uses 192.0.2.10 as an example address.").anonymized).toContain("192.0.2.10");
  });
});

describe("addresses, people, and dates", () => {
  it("redacts a workplace address including the trailing PIN", () => {
    const result = run("Meet Rahul Sharma at Lotus Tower, 4th Floor, Office 12, Indiranagar, Bengaluru 560038.");
    expect(result.anonymized).not.toContain("Rahul Sharma");
    expect(result.anonymized).not.toContain("Lotus Tower");
    expect(result.anonymized).not.toContain("560038");
    expect(result.anonymized).toContain("[PERSON_1]");
  });

  it("keeps two people with the same surname distinct", () => {
    const result = run("Priya Nair asked Rohan Nair to review the draft.");
    expect(result.anonymized).toContain("[PERSON_1]");
    expect(result.anonymized).toContain("[PERSON_2]");
    expect(result.anonymized).not.toContain("Priya");
    expect(result.anonymized).not.toContain("Rohan");
  });

  it("does not turn a date into an address fragment", () => {
    const detected = detectOnly("The outage started on 12 March 2026 at Meridian Business Park.");
    expect(detected.some((item) => item.text === "12 March 2026" && item.type === "date")).toBe(true);
    expect(detected.some((item) => item.type === "address" && item.text.includes("2026"))).toBe(false);
    expect(run("The outage started on 12 March 2026.", "low").anonymized).toContain("12 March 2026");
    expect(run("The outage started on 12 March 2026.").anonymized).toContain("a specific date");
    expect(run("The outage started on 12 March 2026.").anonymized).not.toContain("[ADDRESS] 2026");
  });
});

describe("language, privacy levels, and residual validation", () => {
  it("protects Hinglish identity details", () => {
    const result = run("Mera naam Rahul Sharma hai, mera employee id NEX-EMP-2026-0194 hai, aur mera phone 9876543210 hai.");
    expect(result.anonymized).not.toContain("Rahul Sharma");
    expect(result.anonymized).not.toContain("NEX-EMP-2026-0194");
    expect(result.anonymized).not.toContain("9876543210");
    expect(result.anonymized).toContain("employee id");
  });

  it("applies low, balanced, and high policies without leaking credentials", () => {
    const prompt = "Priya Nair used sk_test_51AbCdEfGh123456789 on 12 March 2026.";
    expect(run(prompt, "low").anonymized).toContain("12 March 2026");
    expect(run(prompt, "low").anonymized).not.toContain("sk_test_");
    expect(run(prompt, "balanced").anonymized).toContain("[PERSON_1]");
    expect(run(prompt, "high").anonymized).toContain("a recent date");
  });

  it("does not report a clean result when a CIN, secret, or identifier suffix remains", () => {
    expect(findRemainingSensitiveSpans("CIN U72900KA2015PTC082911 remains.")).toEqual(
      expect.arrayContaining([expect.stringContaining("U72900KA2015PTC082911")]),
    );
    expect(findRemainingSensitiveSpans("Employee [ID]-A remains.")).toEqual(
      expect.arrayContaining([expect.stringContaining("[ID]-A")]),
    );
    const unresolved = validateOutput("password=SuperSecretPass! leftover@example.com", []);
    expect(unresolved.ok).toBe(false);
    expect(unresolved.status).toBe("high_risk_identifier_detected");
    expect(unresolved.residualFindings.some((item) => item.severity === "error")).toBe(true);
    expect(unresolved.statusLabel).not.toMatch(/completely anonymous/i);

    const secret = detectOnly("API key sk_test_51AbCdEfGh123456789").find((item) => item.type === "secret");
    expect(secret).toBeTruthy();
    const preserved = anonymizePrompt("API key sk_test_51AbCdEfGh123456789", {
      privacyLevel: "balanced",
      overrides: { [secret!.id]: { operator: "preserve" } },
    });
    expect(preserved.anonymized).toContain("sk_test_51AbCdEfGh123456789");
    expect(preserved.validation.status).toBe("high_risk_identifier_detected");
    expect(preserved.validation.residualFindings.some((item) => item.span.includes("sk_test_"))).toBe(true);
  });
});
