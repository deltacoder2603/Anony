# Anony benchmark results

Measured: 2026-12-30T08:07:23.195Z
Runtime: Node v22.23.1

These numbers come from `npm run bench`. They describe the current local engine on this machine.

## Detection quality

- Cases: 60 (50 labeled, 10 negative)
- Precision: 0.96
- Recall: 1
- F1: 0.98
- Exact-span accuracy: 1
- False-positive rate: 0.04

## Residual PII rate

Share of cases whose post-anonymization validation still reported residual direct identifiers.

- Low: 0
- Balanced: 0
- High: 0

## Leak rate

Share of labeled identifiers that still appear in the anonymized prompt.

- Low: 0
- Balanced: 0
- High: 0

## Intent preservation

- Semantic preservation: 1
All labeled intent phrases remained in the output.

## Negative prompts

No identifiers were detected on the negative prompts.

## Latency

| Size | Chars | Mean ms | p50 ms | p95 ms | p99 ms | Heap delta MB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| short | 120 | 0.446 | 0.387 | 0.625 | 3.33 | 3.182 |
| medium | 1000 | 1.406 | 1.334 | 1.906 | 2.592 | 8.115 |
| long | 8000 | 11.732 | 11.679 | 12.292 | 14.533 | 11.536 |

## Microsoft Presidio comparison

Presidio comparison was not run. The Python package presidio_analyzer is not installed in this environment, so no Presidio scores were measured or invented.

## Limits

- Confidence and risk scores are heuristic review aids, not calibrated probabilities.
- Exact-span accuracy is stricter than overlap scoring and can miss a correct detection that covers a longer phrase.
- A clean validation status means no known residual identifiers were found. It does not mean the text is anonymous.

## Case notes

### education-internship

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### education-exam

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### employment-hr

- Detection F1: 0.889
- Missed: none
- Extra detections: my manager
- Balanced leaks: none

### employment-offer

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### relationship-apology

- Detection F1: 0.857
- Missed: none
- Extra detections: had a fight
- Balanced leaks: none

### relationship-family

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### financial-upi

- Detection F1: 0.889
- Missed: none
- Extra detections: ₹18,000
- Balanced leaks: none

### financial-ids

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### developer-incident

- Detection F1: 0.889
- Missed: none
- Extra detections: backend engineer
- Balanced leaks: none

### developer-repo

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### founder-update

- Detection F1: 0.889
- Missed: none
- Extra detections: founder
- Balanced leaks: none

### address-support

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### phone-spaced-india

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### ifsc-pin

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### multiword-city

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### mixed-hindi-english

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### india-ids

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### medical-record

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### hinglish-identity

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### repeated-people

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### technical-preserve

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-linked-list

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-css

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-recipe

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-reference-code

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### bank-account-is

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### bank-account-no

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### bank-account-salary-before

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### bank-account-grouped

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### voter-id-legacy

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### gstin-firm

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### medical-invoice

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### partial-address-gomti

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### partial-address-sector

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### partial-address-civil-lines

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### workplace-cyber-city

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### reporting-manager-unknown

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### supervisor-unknown

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### family-unknown-name

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### person-resolution-firstname

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-twelve-digit

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-technical-endpoint

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-fictional-identifier

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### medical-aph-cln

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### address-floor-tower

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### address-shop-market

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### address-conference-room

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### org-pvt-ltd

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### org-short-alias

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### org-not-person

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### placeholder-aws-invoice

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-technical-config

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### address-tower-code

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### org-hospital-suffix

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### incident-report

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-incident-technical

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### structured-legal-tax-audit

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### credential-private-key

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### address-pin-fragment

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### negative-git-hash

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

