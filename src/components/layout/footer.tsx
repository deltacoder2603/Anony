import Link from "next/link";
import { Wordmark } from "@/components/brand/logo";
import { SITE } from "@/lib/site";

const FOOTER_LINKS = [
  { href: "/workspace", label: "Workspace" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/privacy", label: "Privacy" },
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/about", label: "About" },
  { href: SITE.github, label: "GitHub", external: true },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-12 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm space-y-3">
          <Wordmark />
          <p className="text-sm leading-6 text-muted-foreground">
            {SITE.tagline} {SITE.positioning}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:grid-cols-3">
          {FOOTER_LINKS.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
                target="_blank"
                rel="noreferrer"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ),
          )}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 Anony. Local processing. No account required.</p>
          <p>Anonymization reduces direct exposure. It does not guarantee anonymity.</p>
        </div>
      </div>
    </footer>
  );
}
