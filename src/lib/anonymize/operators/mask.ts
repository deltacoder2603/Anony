export function maskValue(text: string, visible = 4): string {
  const compact = text.replace(/\s+/g, "");
  if (compact.length <= visible) return "*".repeat(Math.max(compact.length, 4));
  return `${"*".repeat(compact.length - visible)}${compact.slice(-visible)}`;
}
