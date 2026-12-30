# Anony

**Think freely. Share privately.**

Repository: [https://github.com/deltacoder2603/Anony](https://github.com/deltacoder2603/Anony)

Anony is a privacy layer for AI. It helps you remove or generalize personally identifiable information before you paste a prompt into ChatGPT, Claude, Gemini, or another model.

The workspace runs in the browser. No account is required. No paid AI API is used.

## What it does

- Detects names, contact details, locations, schools, employers, financial identifiers, and other identifying context
- Applies one of three privacy levels: Low, Balanced, or High
- Optionally rewrites first-person prompts into more neutral language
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
- The current app does not store prompts
- The current app does not call an external LLM
- You control the privacy level and can edit the output

See [PRIVACY.md](./PRIVACY.md) and `/privacy-policy` for the draft policy.

## Test cases

Documented scenarios live in [docs/TEST_CASES.md](./docs/TEST_CASES.md). Automated checks live in `src/lib/anonymize/engine.test.ts`. Benchmark methodology is in [docs/BENCHMARKS.md](./docs/BENCHMARKS.md).

## Project structure

```text
src/app                 Pages and layout
src/components          Marketing, workspace, and UI
src/lib/anonymize       Local detection and rewriting engine
src/lib/examples.ts     Example prompts
benchmarks              Labeled quality and latency benchmarks
```

## License

MIT. See [LICENSE](./LICENSE).
