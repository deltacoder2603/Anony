# Anony benchmark results

Measured: 2026-12-30T04:32:37.402Z
Runtime: Node v22.23.1

These numbers come from `npm run bench`. They describe the current local engine on this machine.

## Detection quality

- Cases: 15 (12 labeled, 3 negative)
- Precision: 1
- Recall: 0.976
- F1: 0.988

## Leak rate

Share of labeled identifiers that still appear in the anonymized prompt.

- Low: 0.045
- Balanced: 0.024
- High: 0.024

## Intent preservation

All labeled intent phrases remained in the output.

## Negative prompts

No identifiers were detected on the negative prompts.

## Latency

| Size | Chars | Mean ms | p50 ms | p95 ms | p99 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| short | 120 | 0.071 | 0.07 | 0.08 | 0.086 |
| medium | 1000 | 0.277 | 0.276 | 0.307 | 0.387 |
| long | 8000 | 2.08 | 2.059 | 2.239 | 2.44 |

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

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### employment-offer

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### relationship-apology

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### relationship-family

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### financial-upi

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### financial-ids

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### developer-incident

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### developer-repo

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### founder-update

- Detection F1: 1
- Missed: none
- Extra detections: none
- Balanced leaks: none

### address-support

- Detection F1: 0.8
- Missed: phone:+91 98765 43210
- Extra detections: none
- Balanced leaks: +91 98765 43210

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

