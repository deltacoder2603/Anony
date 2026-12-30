# Anony benchmark results

Measured: 2026-12-30T05:25:58.792Z
Runtime: Node v22.23.1

These numbers come from `npm run bench`. They describe the current local engine on this machine.

## Detection quality

- Cases: 19 (16 labeled, 3 negative)
- Precision: 0.909
- Recall: 1
- F1: 0.952

## Leak rate

Share of labeled identifiers that still appear in the anonymized prompt.

- Low: 0
- Balanced: 0
- High: 0

## Intent preservation

All labeled intent phrases remained in the output.

## Negative prompts

No identifiers were detected on the negative prompts.

## Latency

| Size | Chars | Mean ms | p50 ms | p95 ms | p99 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| short | 120 | 0.198 | 0.193 | 0.224 | 0.476 |
| medium | 1000 | 0.792 | 0.762 | 0.906 | 1.273 |
| long | 8000 | 6.208 | 6.118 | 6.676 | 7.206 |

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

