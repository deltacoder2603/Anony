import Link from "next/link";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ProductPreview } from "@/components/landing/product-preview";
import { UseCases } from "@/components/landing/use-cases";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <section className="mx-auto w-full max-w-6xl px-5 pt-16 pb-12 sm:px-6 sm:pt-24">
        <div className="max-w-3xl">
          <p className="text-sm text-muted-foreground">Your privacy layer for AI.</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-balance sm:text-6xl">
            Your thoughts are personal. Your AI prompts should be too.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            Anony removes identifying information from your prompts before you share them with AI.
            Get the answers you need without unnecessarily exposing your identity.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button nativeButton={false} render={<Link href="/workspace" />} className="h-11 px-5">
              Try Anony — It&apos;s Free
            </Button>
            <Button nativeButton={false} render={<Link href="/how-it-works" />} variant="outline" className="h-11 px-5">
              See how it works
            </Button>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            No account required · Privacy-first · No paid AI API
          </p>
        </div>
      </section>

      <section id="product" className="mx-auto w-full max-w-6xl px-5 pb-8 sm:px-6">
        <ProductPreview />
      </section>

      <HowItWorks />
      <UseCases />

      <section className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-6">
        <div className="rounded-[24px] border border-border bg-card px-6 py-10 sm:px-10">
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Privacy
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.04em]">
            Your privacy should not depend on another AI.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
            Anony processes prompts in your browser. It does not require registration, does not
            store prompts, and does not send your text to a paid AI API. Anonymization reduces
            direct exposure. It cannot eliminate every possible inference.
          </p>
          <div className="mt-6">
            <Button nativeButton={false} render={<Link href="/privacy" />} variant="outline" className="h-10 px-4">
              Read the privacy architecture
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
