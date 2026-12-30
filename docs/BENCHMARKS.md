# Anony benchmarks

These benchmarks measure the local anonymization engine. They do not call an external model.

## What is measured

1. **Detection quality**  
   Labeled prompts list the identifiers that should be found. A detection counts as a hit when its span overlaps the labeled span.

2. **Leak rate**  
   After anonymization, the runner checks whether labeled identifiers still appear in the output. Low privacy only checks direct identifiers. Balanced and High check the broader labeled set.

3. **Intent preservation**  
   Each case lists task phrases that should remain, such as `internship` or `apologize`.

4. **Negative prompts**  
   Generic technical or everyday prompts should not produce detections.

5. **Exact-span accuracy**  
   A detection counts as an exact hit only when its start and end offsets match the labeled span.

6. **Residual PII rate**  
   After anonymization, the runner records how often validation still reports residual direct identifiers.

7. **Latency and memory**  
   The engine is timed on short, medium, and long prompts after a warmup. Results include mean, p50, p95, p99, and heap change.

8. **Presidio comparison**  
   A paired comparison is run only when Microsoft Presidio is installed. If it is not installed, the report says so and does not invent scores.

## How to run

```bash
npm run bench
```

The command writes:

- `docs/BENCHMARK_RESULTS.md`
- `docs/benchmark-results.json`

## Dataset

The labeled set lives in `benchmarks/dataset.ts`. It covers education, employment, relationships, financial details, Indian identifiers, medical invoices, healthcare references, complete address spans, organization suffixes, partial addresses, reporting-name context, developer incidents, founder updates, and negative prompts.

## Limits

- The dataset is small and hand-labeled. It is a regression check, not a claim of general anonymity.
- Span overlap can credit a detection that covers a labeled identifier as part of a longer phrase.
- Latency depends on the machine that runs the benchmark.
- A low leak rate means the labeled strings were removed or rewritten. It does not mean the remaining text cannot be re-identified.
