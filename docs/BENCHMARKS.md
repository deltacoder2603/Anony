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

5. **Latency**  
   The engine is timed on short, medium, and long prompts after a warmup. Results include mean, p50, p95, and p99.

## How to run

```bash
npm run bench
```

The command writes:

- `docs/BENCHMARK_RESULTS.md`
- `docs/benchmark-results.json`

## Dataset

The labeled set lives in `benchmarks/dataset.ts`. It covers education, employment, relationships, financial details, developer incidents, founder updates, addresses, and negative prompts.

## Limits

- The dataset is small and hand-labeled. It is a regression check, not a claim of general anonymity.
- Span overlap can credit a detection that covers a labeled identifier as part of a longer phrase.
- Latency depends on the machine that runs the benchmark.
- A low leak rate means the labeled strings were removed or rewritten. It does not mean the remaining text cannot be re-identified.
