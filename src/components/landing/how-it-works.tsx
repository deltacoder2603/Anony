import { ClipboardPaste, ScanSearch, Share } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Paste",
    description: "Paste your question or personal context into Anony.",
    icon: ClipboardPaste,
  },
  {
    number: "02",
    title: "Anonymize",
    description: "Anony detects sensitive information and generalizes identifying details.",
    icon: ScanSearch,
  },
  {
    number: "03",
    title: "Share",
    description: "Copy the privacy-adjusted prompt into ChatGPT, Claude, Gemini, or another AI platform.",
    icon: Share,
  },
];

export function HowItWorks({ compact = false }: { compact?: boolean }) {
  return (
    <section className={compact ? "" : "mx-auto w-full max-w-6xl px-5 py-20 sm:px-6"}>
      {!compact && (
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
            Three steps. Nothing leaves the browser.
          </h2>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step) => (
          <article key={step.number} className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-[0.16em] text-muted-foreground">
                {step.number}
              </span>
              <step.icon className="size-4 text-muted-foreground" />
            </div>
            <h3 className="mt-8 text-lg font-medium tracking-[-0.03em]">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
