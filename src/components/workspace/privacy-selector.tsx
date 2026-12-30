"use client";

import type { PrivacyLevel } from "@/lib/anonymize/types";
import { cn } from "@/lib/utils";

const OPTIONS: Array<{
  id: PrivacyLevel;
  title: string;
  description: string;
}> = [
  {
    id: "low",
    title: "Low Privacy",
    description: "Replace obvious direct identifiers. Preserve technical and professional context.",
  },
  {
    id: "balanced",
    title: "Balanced Privacy",
    description: "Pseudonymize people and organizations. Generalize sensitive locations.",
  },
  {
    id: "high",
    title: "High Privacy",
    description: "Generalize employers, schools, locations, and other indirect identifiers.",
  },
];

export function PrivacySelector({
  value,
  onChange,
}: {
  value: PrivacyLevel;
  onChange: (value: PrivacyLevel) => void;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {OPTIONS.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={selected}
            className={cn(
              "rounded-xl border bg-card px-4 py-3.5 text-left transition-all",
              selected
                ? "border-foreground shadow-[0_0_0_1px_#161616]"
                : "border-border hover:border-foreground/30",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium">{option.title}</p>
              <span
                className={cn(
                  "size-2 rounded-full",
                  selected ? "bg-brand" : "bg-border",
                )}
              />
            </div>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
              {option.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}
