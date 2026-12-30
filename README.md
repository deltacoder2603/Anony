# Anony

**Think freely. Share privately.**

Repository: [https://github.com/deltacoder2603/Anony](https://github.com/deltacoder2603/Anony)

Anony is a privacy layer for AI. It helps you remove or generalize personally identifiable information before you paste a prompt into ChatGPT, Claude, Gemini, or another model.

The workspace runs in the browser. No account is required. No paid AI API is used.

## What it does

- Detects names, contact details, locations, schools, employers, financial identifiers, GSTIN, medical details, Indian identity documents, and mixed Hindi-English text
- Uses a modular recognizer registry, overlap resolution, and configurable anonymization operators
- Applies one of three privacy levels: Low, Balanced, or High
- Optionally rewrites first-person prompts into more neutral language
- Lets you preserve, redact, or replace individual detections, then review a residual PII validation report
- Lets you edit the anonymized prompt, compare it with the original, and copy the result

Anonymization reduces direct exposure. It does not guarantee anonymity.

## Tech stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide icons
- Local, client-side anonymization

## Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The workspace is at [http://localhost:3000/workspace](http://localhost:3000/workspace).

## Scripts

```bash
npm run dev      # start the local app
npm run test     # run anonymization engine tests
npm run bench    # run detection, leak, intent, and latency benchmarks
npm run lint     # lint the project
npm run build    # production build
npm start        # serve the production build
```

## Privacy architecture

- Prompt analysis happens in the browser
- Detection uses a Presidio-inspired recognizer registry with regex, dictionary, contextual, Hindi, medical, and Indian-identifier recognizers
- Overlaps are resolved before any replacement is applied
- Operators include redact, replace, generalize, pseudonymize, and mask
- Low, Balanced, and High are separate policy configuration modules
- Repeated entities keep stable placeholders such as `[PERSON_1]`
- The output is checked again for remaining direct identifiers
- Optional local NER is not bundled; if a model is added later it must stay on-device
- The current app does not store prompts
- The current app does not call an external LLM
- You control the privacy level, per-entity operators, and can edit the output

This architecture is inspired by Microsoft Presidio's recognizer and operator design. Anony is an independent project and is not affiliated with Microsoft.

Confidence scores are heuristic review aids, not calibrated probabilities. Risk labels describe remaining combinations of details. They do not measure the chance of re-identification. Validation never claims that a prompt is completely anonymous.

See [PRIVACY.md](./PRIVACY.md) and `/privacy-policy` for the draft policy.

## Test cases

Documented scenarios live in [docs/TEST_CASES.md](./docs/TEST_CASES.md). Automated checks live in `src/lib/anonymize/*.test.ts`. Benchmark methodology is in [docs/BENCHMARKS.md](./docs/BENCHMARKS.md). Latest measured results are in [docs/BENCHMARK_RESULTS.md](./docs/BENCHMARK_RESULTS.md).

## Project structure

```text
src/app                 Pages and layout
src/components          Marketing, workspace, and UI
src/lib/anonymize       Local Presidio-inspired anonymization engine
src/lib/examples.ts     Example prompts
benchmarks              Labeled quality and latency benchmarks
docs                    Test cases, benchmark method, and latest results
```

## License

MIT. See [LICENSE](./LICENSE).
