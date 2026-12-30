export interface NormalizedInput {
  original: string;
  text: string;
}

/**
 * Length-preserving cleanup so detector offsets still map onto the original prompt.
 */
export function normalizeInput(original: string): NormalizedInput {
  const text = original.replace(/\u00a0/g, " ").replace(/\u200b/g, " ");
  return { original, text };
}
