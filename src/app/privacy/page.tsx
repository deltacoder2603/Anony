import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy and Security",
  description: "How Anony processes prompts and what it does not claim.",
};

const POINTS = [
  {
    title: "Browser-based processing",
    body: "Prompt analysis and anonymization run locally in your browser. The current implementation does not send prompt text to an Anony server.",
  },
  {
    title: "No mandatory registration",
    body: "The workspace is available without an account, email address, or login.",
  },
  {
    title: "No prompt storage",
    body: "Anony does not save prompts to a database. Clearing the workspace removes the text from the page. Your browser may still keep ordinary session state until you leave or refresh.",
  },
  {
    title: "No paid AI API dependency",
    body: "Anony does not call ChatGPT, Claude, Gemini, or any other paid model API to rewrite your prompt.",
  },
  {
    title: "User-controlled anonymization",
    body: "You choose the privacy level, decide whether to use third-person rewriting, and can edit the output before copying it.",
  },
  {
    title: "No unnecessary external data transmission",
    body: "The product is designed so the sensitive step happens on your device. Standard website hosting still receives ordinary page requests, such as loading the app itself.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-6">
      <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
        Privacy and security
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">
        Your privacy should not depend on another AI.
      </h1>
      <p className="mt-5 text-base leading-7 text-muted-foreground">
        Anony is a local privacy layer for prompts. It reduces direct exposure of names, contact
        details, locations, organizations, and other identifying context before you share text
        with an AI platform.
      </p>

      <div className="mt-10 space-y-4">
        {POINTS.map((point) => (
          <article key={point.title} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-sm font-medium">{point.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{point.body}</p>
          </article>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-sm font-medium">What Anony does not guarantee</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Anonymization reduces direct exposure. It cannot eliminate all possible inferences.
          A model or a person may still guess identity from writing style, rare combinations of
          facts, or information you choose to leave in the prompt. Anony does not prevent AI
          providers from profiling users, and it does not guarantee anonymity.
        </p>
      </section>

      <p className="mt-8 text-sm text-muted-foreground">
        Read the{" "}
        <Link href="/privacy-policy" className="text-foreground underline underline-offset-4">
          privacy policy draft
        </Link>
        .
      </p>
    </div>
  );
}
