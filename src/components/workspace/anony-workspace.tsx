"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Eraser,
  LoaderCircle,
  RefreshCcw,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { DetectionSummaryPanel } from "@/components/workspace/detection-summary";
import { EntityControls } from "@/components/workspace/entity-controls";
import { HighlightedText, HighlightLegend } from "@/components/workspace/highlighted-text";
import { PrivacySelector } from "@/components/workspace/privacy-selector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { anonymizePrompt, clearAnonymizeCache } from "@/lib/anonymize/engine";
import { segmentAnonymized, segmentOriginal } from "@/lib/anonymize/highlight";
import type { AnonymizeResult, OperatorName, PrivacyLevel } from "@/lib/anonymize/types";
import { copyText } from "@/lib/clipboard";
import { EXAMPLE_PROMPTS } from "@/lib/examples";
import { cn } from "@/lib/utils";

const MAX_CHARS = 12000;

export function AnonyWorkspace({
  compact = false,
  initialPrompt = "",
}: {
  compact?: boolean;
  initialPrompt?: string;
}) {
  const [original, setOriginal] = useState(initialPrompt);
  const [output, setOutput] = useState("");
  const [privacyLevel, setPrivacyLevel] = useState<PrivacyLevel>("balanced");
  const [thirdPerson, setThirdPerson] = useState(false);
  const [result, setResult] = useState<AnonymizeResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"original" | "anonymized" | null>(null);
  const [exampleIndex, setExampleIndex] = useState(0);
  const [showOriginalHighlights, setShowOriginalHighlights] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, OperatorName>>({});

  const originalSegments = useMemo(() => {
    if (!result) return [];
    return segmentOriginal(original, result.entities);
  }, [original, result]);

  const outputSegments = useMemo(() => {
    if (!result || output !== result.anonymized) return [];
    return segmentAnonymized(output, result.entities);
  }, [output, result]);

  const outputEdited = Boolean(result && output !== result.anonymized);

  async function handleCopy(kind: "original" | "anonymized") {
    try {
      await copyText(kind === "original" ? original : output);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setError("Could not copy to the clipboard. Select the text and copy it manually.");
    }
  }

  function runAnonymize() {
    const prompt = original.trim();
    if (!prompt) {
      setError("Paste a prompt before anonymizing.");
      return;
    }
    if (original.length > MAX_CHARS) {
      setError(`Prompts longer than ${MAX_CHARS.toLocaleString()} characters are not supported.`);
      return;
    }

    setError(null);
    setProcessing(true);

    window.setTimeout(() => {
      try {
        const next = anonymizePrompt(original, {
          privacyLevel,
          thirdPerson,
          overrides: Object.fromEntries(
            Object.entries(overrides).map(([id, operator]) => [id, { operator }]),
          ),
        });
        setResult(next);
        setOutput(next.anonymized);
        setShowOriginalHighlights(true);
      } catch {
        setError("Anony could not process this prompt. Try again with plain text.");
      } finally {
        setProcessing(false);
      }
    }, 180);
  }

  function clearWorkspace() {
    setOriginal("");
    setOutput("");
    setResult(null);
    setError(null);
    setShowOriginalHighlights(false);
    setOverrides({});
    clearAnonymizeCache();
  }

  function updateOverride(entityId: string, operator: OperatorName | "default") {
    const nextOverrides = { ...overrides };
    if (operator === "default") delete nextOverrides[entityId];
    else nextOverrides[entityId] = operator;
    setOverrides(nextOverrides);
    if (!original.trim()) return;
    const next = anonymizePrompt(original, {
      privacyLevel,
      thirdPerson,
      overrides: Object.fromEntries(
        Object.entries(nextOverrides).map(([id, value]) => [id, { operator: value }]),
      ),
    });
    setResult(next);
    setOutput(next.anonymized);
  }

  function resetTransformation() {
    if (!result) return;
    setOutput(result.anonymized);
    setError(null);
  }

  function loadExample() {
    const example = EXAMPLE_PROMPTS[exampleIndex % EXAMPLE_PROMPTS.length];
    setOriginal(example.prompt);
    setOutput("");
    setResult(null);
    setError(null);
    setShowOriginalHighlights(false);
    setOverrides({});
    setExampleIndex((current) => current + 1);
  }

  return (
    <div className={cn("space-y-6", compact && "space-y-4")}>
      {!compact && (
        <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              Product
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Anony Workspace</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Make your prompts safer before sharing them with AI.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="h-7 rounded-full px-3">
              Local processing
            </Badge>
            <Badge variant="outline" className="h-7 rounded-full px-3">
              No account required
            </Badge>
          </div>
        </div>
      )}

      <PrivacySelector value={privacyLevel} onChange={setPrivacyLevel} />

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">Third-person transformation</p>
          <p className="text-xs text-muted-foreground">
            Optional. Rewrites first-person descriptions into neutral language.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={thirdPerson}
            onCheckedChange={setThirdPerson}
            aria-label="Enable third-person transformation"
          />
          {thirdPerson ? "On" : "Off"}
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel-shadow flex h-[520px] flex-col overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div>
              <h2 className="text-sm font-medium">Original prompt</h2>
              <p className="text-xs text-muted-foreground">Paste the text you plan to share.</p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={loadExample}>
                Example prompt
              </Button>
              <Button variant="ghost" size="sm" onClick={clearWorkspace}>
                <Eraser />
                Clear
              </Button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col p-4">
            {showOriginalHighlights && result ? (
              <button
                type="button"
                onClick={() => setShowOriginalHighlights(false)}
                className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-border bg-background px-3 py-3 text-left"
              >
                <HighlightedText segments={originalSegments} className="break-words" />
                <p className="mt-3 text-xs text-muted-foreground">Click to edit the original prompt.</p>
              </button>
            ) : (
              <Textarea
                value={original}
                onChange={(event) => {
                  setOriginal(event.target.value);
                  setShowOriginalHighlights(false);
                  setOverrides({});
                }}
                placeholder="Paste your prompt here..."
                className="field-sizing-fixed h-full min-h-0 flex-1 resize-none overflow-y-auto border-border bg-background px-3 py-3 text-[15px] leading-7 md:text-[15px]"
                aria-label="Original prompt"
              />
            )}
            <div className="mt-3 flex shrink-0 items-center justify-between text-xs text-muted-foreground">
              <span>{original.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}</span>
              <Button variant="ghost" size="sm" onClick={() => handleCopy("original")} disabled={!original}>
                {copied === "original" ? <Check /> : <Copy />}
                Copy original
              </Button>
            </div>
          </div>
        </section>

        <section className="panel-shadow flex h-[520px] flex-col overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div>
              <h2 className="text-sm font-medium">Anonymized prompt</h2>
              <p className="text-xs text-muted-foreground">
                {outputEdited ? "Edited after transformation." : "Review, edit, then copy."}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={runAnonymize} disabled={processing || !original}>
                <RefreshCcw />
                Regenerate
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleCopy("anonymized")} disabled={!output}>
                {copied === "anonymized" ? <Check /> : <Copy />}
                Copy
              </Button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col p-4">
            {!output && !processing ? (
              <div className="flex min-h-0 flex-1 items-center justify-center rounded-xl border border-dashed border-border bg-background px-6 text-center">
                <div>
                  <p className="text-sm font-medium">No anonymized prompt yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Choose a privacy level and run Anonymize Prompt.
                  </p>
                </div>
              </div>
            ) : (
              <Textarea
                value={output}
                onChange={(event) => setOutput(event.target.value)}
                className="field-sizing-fixed h-full min-h-0 flex-1 resize-none overflow-y-auto border-border bg-background px-3 py-3 text-[15px] leading-7 md:text-[15px]"
                aria-label="Anonymized prompt"
              />
            )}

            {outputSegments.length > 0 && (
              <div className="mt-3 max-h-[120px] shrink-0 overflow-y-auto rounded-xl border border-border bg-background px-3 py-3">
                <p className="mb-2 text-xs text-muted-foreground">Highlighted changes</p>
                <HighlightedText segments={outputSegments} className="break-words" />
              </div>
            )}
          </div>
        </section>
      </div>

      {result && <HighlightLegend />}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={runAnonymize}
            disabled={processing}
            className="h-11 bg-brand px-5 text-brand-foreground hover:bg-brand/90"
          >
            {processing ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
            {processing ? "Processing locally…" : "Anonymize Prompt"}
          </Button>
          <Button variant="outline" className="h-11" onClick={resetTransformation} disabled={!result}>
            <RotateCcw />
            Reset transformation
          </Button>
          <Button variant="outline" className="h-11" onClick={clearWorkspace}>
            Clear workspace
          </Button>
        </div>
        {processing && (
          <p className="text-sm text-muted-foreground">Analyzing the prompt in this browser.</p>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {result && !compact && (
        <EntityControls entities={result.entities} overrides={overrides} onChange={updateOverride} />
      )}

      {result && !compact && <DetectionSummaryPanel result={result} />}
    </div>
  );
}
