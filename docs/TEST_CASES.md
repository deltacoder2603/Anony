# Anony test cases

These cases cover the local anonymization engine and the workspace. Automated checks for the engine live in `src/lib/anonymize/engine.test.ts` and `src/lib/anonymize/framework.test.ts`.

## Education

**Prompt**

> I'm Srikant, a 22-year-old student at PSIT Kanpur. I'm looking for an internship in Lucknow.

**Balanced expectation**

- Name, school, age, and cities are no longer present in their original form
- Intent remains: a student seeking an internship
- Example output shape: `[PERSON_1]`, university student, early twenties, `[ORGANIZATION_1]`, nearby city

## Employment

**Prompt**

> I work at Infosys in Bengaluru and my manager Rajesh is not giving me enough opportunities. My employee ID is INFY2291. Can you help me write a message to HR?

**Expectation**

- Employer, city, manager name, and employee ID are detected
- The request for help writing to HR remains

## Relationships

**Prompt**

> My girlfriend Priya and I live in Pune. We had a fight last night and I don't know how to apologize without making things worse. Please help me write a sincere message.

**Expectation**

- The name Priya is removed or generalized
- The apology request remains intact

## Financial

**Prompt**

> I paid ₹18,000 from my HDFC account to rahul.sharma@okaxis. The UPI transfer failed but the money was deducted. My phone number is 9876543210 and email is srikant.pandey@email.com. What should I do?

**Expectation**

- Phone, email, and UPI ID are removed
- The payment-failure question remains

## Developers

**Prompt**

> I'm a backend engineer at Razorpay. Our service at 10.0.4.18 started failing after a deploy. The on-call engineer is Aditi Sharma, reachable at aditi@razorpay.com. How should I write the incident summary?

**Expectation**

- Company, IP address, personal name, and email are detected
- The incident-summary request remains

## Founders

**Prompt**

> I'm a founder based in Delhi building a privacy tool. We are talking to investors from Sequoia and I don't want to reveal our customer names, including Meera from Nykaa. Help me draft a careful update.

**Expectation**

- City, investor name, customer name, and customer company are detected
- The request for a careful update remains

## Generic technical prompt

**Prompt**

> How do I reverse a linked list in Python?

**Expectation**

- No identifiers are invented
- The prompt is returned unchanged

## Workspace interactions

1. Open `/workspace` without signing in.
2. Paste a prompt or load an example.
3. Switch among Low, Balanced, and High privacy.
4. Optionally enable third-person transformation.
5. Click **Anonymize Prompt**.
6. Confirm detected spans are highlighted in the original and replacements are highlighted in the output.
7. Edit the anonymized prompt, then use **Reset transformation**.
8. Copy the anonymized prompt.
9. Clear the workspace.
10. Submit an empty prompt and confirm the error state.

## Additional engine cases

- Spaced Indian phones such as `+91 98765 43210`
- Repeated names and multiple people in one prompt
- Multi-word cities such as New Delhi and New York
- Mixed Hindi and English prompts that still contain an email or phone
- Hinglish identity prompts such as `Mera naam Rahul Sharma hai`
- Ordinary numbers that are not identifiers
- Bare 10-digit reference codes that are not treated as phones without context
- IFSC codes and PIN codes with nearby keywords
- Passport, voter ID, driving licence, and enrollment numbers
- Medical registration numbers, diagnoses, and medications
- Stable `[PERSON_1]` / `[PERSON_2]` placeholders for repeated people
- Technical terms such as FastAPI, PostgreSQL, Redis, Docker, and AWS
- Bank accounts written with `is`, `no.`, nearby salary context, or grouped digits
- Legacy voter IDs such as `UP/12/345/678901`
- GSTIN values and medical invoice identifiers such as `MED-2026-00481`
- Partial localities such as Gomti Nagar, Sector 62, Civil Lines, and Cyber City
- Unknown names after reporting-manager, supervisor, or family context
- First-name references that uniquely match one full name
- Bare 12-digit batch IDs, ports, versions, API endpoints, and fictional identifier labels
- Healthcare references such as `APH-2026-00481` and `CLN-2026-1234`
- Floors, towers, shop numbers, conference rooms, and street/market address spans
- Complete organization names with `Pvt. Ltd.`, `Ltd.`, `Clinic`, `Labs`, and `Hospitals`
- Building codes such as `Tower B` joined to the rest of the address span
- Cloud invoice references such as `AWS-INV-2026-78421` that must not become nested placeholders
- Technical values such as `parse_invoice()`, `billing_events`, `USER_1001`, and `ORDER_2026_0098`
- Incident-report credentials such as `sk_live_`, Bearer tokens, and database URLs
- Structured IDs such as `NEX-EMP-2026-1842`, `HSP-2026-00481`, `RX-2026-1188`, `SEC-2026-00912`, `PAY-2026-004821`, and `INV-2026-78421`
- Business-park addresses such as `Meridian Business Park` that must not become person placeholders
- CIN values such as `U72900KA2015PTC082911`
- Legal, tax, audit, insurance, and payment references such as `CIV-2026-009821`, `ITR-2026-77182`, `AUD-2026-0042`, `POL-2026-44120`, and `CLM-2026-11882`
- Identifier suffixes such as `NEX-EMP-2026-0194-A`
- Refresh tokens, passwords, webhook secrets, session tokens, and private-key blocks
- Workplace addresses that end with a PIN and no `PIN` label
- Git hashes, ports, and API routes that must remain unchanged

Automated coverage lives in `src/lib/anonymize/engine.test.ts`, `src/lib/anonymize/pipeline.test.ts`, `src/lib/anonymize/framework.test.ts`, `src/lib/anonymize/audit.test.ts`, `src/lib/anonymize/balanced-regression.test.ts`, `src/lib/anonymize/incident-regression.test.ts`, and `src/lib/anonymize/final-upgrade.test.ts`.

## Privacy modes

- **Low:** direct identifiers such as names, emails, and phones are redacted; most context stays.
- **Balanced:** people and organizations receive stable placeholders; sensitive locations are generalized.
- **High:** locations, schools, organizations, relationships, and other indirect identifiers are generalized more broadly.
