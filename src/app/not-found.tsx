import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-start justify-center px-5 py-16 sm:px-6">
      <p className="text-sm text-muted-foreground">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">This page is not here.</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        The workspace is still available. You can paste a prompt and anonymize it without an account.
      </p>
      <div className="mt-6 flex gap-3">
        <Button nativeButton={false} render={<Link href="/workspace" />}>Launch Anony</Button>
        <Button nativeButton={false} render={<Link href="/" />} variant="outline">
          Back home
        </Button>
      </div>
    </div>
  );
}
