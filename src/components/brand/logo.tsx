import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={cn("size-7", className)}
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="8" fill="currentColor" />
      <path
        d="M9.2 19.2 14 8.6l4.8 10.6"
        fill="none"
        stroke="#F6F5F2"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.1 15.4h5.8"
        fill="none"
        stroke="#F6F5F2"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <rect x="8.2" y="17.15" width="11.6" height="1.7" rx="0.85" fill="#7DCAA8" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-80",
        className,
      )}
    >
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-[-0.03em]">Anony</span>
    </Link>
  );
}
