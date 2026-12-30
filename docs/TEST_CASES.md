# Anony test cases

These cases cover the local anonymization engine and the workspace. Automated checks for the engine live in `src/lib/anonymize/engine.test.ts`.

## Education

**Prompt**

> I'm Srikant, a 22-year-old student at PSIT Kanpur. I'm looking for an internship in Lucknow.

**Balanced expectation**

- Name, school, age, and cities are no longer present in their original form
- Intent remains: a student seeking an internship
- Example output shape: university student, early twenties, private engineering institution, nearby city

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
- Ordinary numbers that are not identifiers
- IFSC codes and PIN codes with nearby keywords

Automated coverage lives in `src/lib/anonymize/engine.test.ts` and `src/lib/anonymize/pipeline.test.ts`.

## Privacy modes

- **Low:** direct identifiers such as names, emails, and phones are masked; most context stays.
- **Balanced:** identifying details are generalized while the task remains clear.
- **High:** locations, schools, and organizations are generalized more broadly.
