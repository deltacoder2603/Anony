import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy policy draft",
  description: "Draft privacy policy for Anony.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-6">
      <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
        Draft
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">Privacy policy</h1>
      <p className="mt-4 text-sm text-muted-foreground">Last updated: 30 December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-7 text-muted-foreground">
        <section>
          <h2 className="text-base font-medium text-foreground">1. What Anony does</h2>
          <p className="mt-2">
            Anony is a browser-based tool that helps you remove or generalize identifying
            information in prompts before you share them with third-party AI services.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-foreground">2. Prompt processing</h2>
          <p className="mt-2">
            In the current version, prompt text is processed locally in your browser. Anony does
            not require an account and does not store prompts on an Anony application server.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-foreground">3. Information we do not collect through the workspace</h2>
          <p className="mt-2">
            The workspace does not ask for your name, email, or payment details. Copying a prompt
            uses your browser clipboard. That action stays on your device.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-foreground">4. Hosting and technical logs</h2>
          <p className="mt-2">
            Like any website, the host that serves Anony may receive standard request data such as
            IP address, browser type, and timestamps. Those logs are separate from prompt
            anonymization and depend on the hosting provider you use to deploy the site.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-foreground">5. Third-party AI platforms</h2>
          <p className="mt-2">
            After you copy an anonymized prompt, any later sharing with ChatGPT, Claude, Gemini,
            or another service is governed by that service’s own terms and privacy policy. Anony
            does not control those platforms.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-foreground">6. Limits of anonymization</h2>
          <p className="mt-2">
            Anony reduces direct identifiers. It does not guarantee anonymity and cannot prevent
            every inference. You remain responsible for reviewing the output before you share it.
          </p>
        </section>
        <section>
          <h2 className="text-base font-medium text-foreground">7. Changes</h2>
          <p className="mt-2">
            This is a draft policy for the current local-only product. If a future version adds
            accounts, storage, or server-side processing, this policy must be updated before those
            features ship.
          </p>
        </section>
      </div>
    </div>
  );
}
