import type { Metadata } from "next";
import Link from "next/link";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How it works",
  description: "Paste, anonymize, and share a privacy-adjusted prompt.",
};

export default function HowItWorksPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          How it works
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">
          A short path from a personal prompt to a safer one.
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Anony is a standalone website. You paste a prompt, choose how much context to keep,
          and copy the result into the AI tool you already use.
        </p>
      </div>

      <div className="mt-12">
        <HowItWorks compact />
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Local analysis",
            body: "Detection and rewriting run in the browser with separate recognizers, privacy policies, and a final output check.",
          },
          {
            title: "You stay in control",
            body: "Pick a privacy level, optionally rewrite to third person, then edit the output before you copy it.",
          },
          {
            title: "Share on your terms",
            body: "Anony does not send the prompt to ChatGPT, Claude, Gemini, or any other model. You decide what to paste next.",
          },
        ].map((item) => (
          <article key={item.title} className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-sm font-medium">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-12">
        <Button nativeButton={false} render={<Link href="/workspace" />} className="h-11 px-5">
          Launch Anony
        </Button>
      </div>
    </div>
  );
}
