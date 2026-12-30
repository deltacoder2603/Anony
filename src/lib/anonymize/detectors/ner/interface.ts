import type { RawDetection } from "@/lib/anonymize/types";

export interface NerRecognizer {
  id: string;
  ready: boolean;
  recognize(text: string): Promise<RawDetection[]> | RawDetection[];
}

export interface NerLoadResult {
  recognizer: NerRecognizer;
  fallback: boolean;
  reason?: string;
}
