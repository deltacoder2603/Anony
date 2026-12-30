import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Why Anony exists and how the product is built.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-6">
      <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">About</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">{SITE.tagline}</h1>
      <p className="mt-5 text-base leading-7 text-muted-foreground">
        Anony helps people use AI without unnecessarily exposing personal identity, relationships,
        workplace information, educational background, or other sensitive context.
      </p>
      <p className="mt-4 text-base leading-7 text-muted-foreground">
        The product is a standalone website. It is built for people who want a practical pause
        before pasting a prompt into ChatGPT, Claude, Gemini, or another model. The workspace
        detects identifying details, applies the privacy level you choose, and lets you edit the
        result.
      </p>
      <p className="mt-4 text-base leading-7 text-muted-foreground">
        Anony is intentionally narrow. It is a privacy layer for prompts. It is a rewriting aid
        that keeps the original intent while reducing direct identifiers.
      </p>
      <div className="mt-8">
        <Button nativeButton={false} render={<Link href="/workspace" />} className="h-11 px-5">
          Open the workspace
        </Button>
      </div>
    </div>
  );
}
