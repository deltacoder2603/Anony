"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { HighlightedText, HighlightLegend } from "@/components/workspace/highlighted-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { anonymizePrompt } from "@/lib/anonymize/engine";
import { segmentAnonymized, segmentOriginal } from "@/lib/anonymize/highlight";
import type { PrivacyLevel } from "@/lib/anonymize/types";
import { copyText } from "@/lib/clipboard";
import { HERO_EXAMPLE } from "@/lib/examples";
import { cn } from "@/lib/utils";

const LEVELS: PrivacyLevel[] = ["low", "balanced", "high"];

export function ProductPreview() {
  const [privacyLevel, setPrivacyLevel] = useState<PrivacyLevel>("balanced");
  const [copied, setCopied] = useState(false);
  const result = useMemo(
    () => anonymizePrompt(HERO_EXAMPLE.prompt, { privacyLevel }),
    [privacyLevel],
  );

  async function handleCopy() {
    await copyText(result.anonymized);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="panel-shadow overflow-hidden rounded-[22px] border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#e3e0d8]" />
          <span className="size-2.5 rounded-full bg-[#e3e0d8]" />
          <span className="size-2.5 rounded-full bg-[#e3e0d8]" />
          <span className="ml-2 text-xs text-muted-foreground">Anony Workspace</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setPrivacyLevel(level)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs capitalize transition-colors",
                privacyLevel === level
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2">
        <div className="border-b border-border p-5 lg:border-r lg:border-b-0">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-medium">Original prompt</p>
            <Badge variant="outline">Detected</Badge>
          </div>
          <HighlightedText segments={segmentOriginal(result.original, result.entities)} />
        </div>
        <div className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-medium">Anonymized prompt</p>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check /> : <Copy />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <HighlightedText segments={segmentAnonymized(result.anonymized, result.entities)} />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <HighlightLegend />
        <Button nativeButton={false} render={<Link href="/workspace" />} variant="ghost" size="sm">
          Open full workspace
        </Button>
      </div>
    </div>
  );
}
