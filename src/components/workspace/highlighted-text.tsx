import type { TextSegment } from "@/lib/anonymize/highlight";
import { cn } from "@/lib/utils";

export function HighlightedText({
  segments,
  className,
}: {
  segments: TextSegment[];
  className?: string;
}) {
  return (
    <p className={cn("whitespace-pre-wrap text-[15px] leading-7 text-foreground", className)}>
      {segments.map((segment, index) => {
        if (segment.kind === "plain") {
          return <span key={`${segment.text}-${index}`}>{segment.text}</span>;
        }

        return (
          <mark
            key={`${segment.text}-${index}`}
            className={cn(
              "rounded-[4px] px-0.5 py-px",
              segment.kind === "sensitive"
                ? "bg-sensitive text-sensitive-foreground"
                : "bg-safe text-safe-foreground",
            )}
          >
            {segment.text}
          </mark>
        );
      })}
    </p>
  );
}

export function HighlightLegend() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-2">
        <span className="size-2.5 rounded-sm bg-sensitive" />
        Detected sensitive information
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="size-2.5 rounded-sm bg-safe" />
        Generalized or removed information
      </span>
    </div>
  );
}
