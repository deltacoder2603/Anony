export class TokenMap {
  private readonly values = new Map<string, string>();
  private readonly counts = new Map<string, number>();

  tokenFor(kind: string, original: string): string {
    const key = `${kind}:${original.trim().toLowerCase()}`;
    const existing = this.values.get(key);
    if (existing) return existing;
    const next = (this.counts.get(kind) ?? 0) + 1;
    this.counts.set(kind, next);
    const token = `${kind}_${next}`;
    this.values.set(key, token);
    return token;
  }
}
