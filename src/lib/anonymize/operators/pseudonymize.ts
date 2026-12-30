export class EntityMap {
  private readonly values = new Map<string, string>();
  private readonly counts = new Map<string, number>();
  private personNames: string[] = [];
  private organizationNames: string[] = [];

  setPersonNames(names: string[]) {
    this.personNames = names;
  }

  setOrganizationNames(names: string[]) {
    this.organizationNames = names;
  }

  placeholderFor(kind: string, original: string): string {
    const canonical =
      kind === "PERSON"
        ? canonicalPersonName(original, this.personNames)
        : kind === "ORGANIZATION"
          ? canonicalOrganizationName(original, this.organizationNames)
          : original;
    const key = `${kind}:${canonical.trim().toLowerCase()}`;
    const existing = this.values.get(key);
    if (existing) return existing;
    const next = (this.counts.get(kind) ?? 0) + 1;
    this.counts.set(kind, next);
    const token = `[${kind}_${next}]`;
    this.values.set(key, token);
    return token;
  }
}

export function canonicalPersonName(name: string, allNames: string[]): string {
  const lower = name.trim().toLowerCase();
  const parts = lower.split(/\s+/);
  if (parts.length !== 1) return lower;

  const matches = [
    ...new Set(
      allNames
        .map((item) => item.trim().toLowerCase())
        .filter((item) => {
          const tokens = item.split(/\s+/);
          return tokens.length >= 2 && (tokens[0] === lower || tokens[tokens.length - 1] === lower);
        }),
    ),
  ];

  return matches.length === 1 ? (matches[0] ?? lower) : lower;
}

export function canonicalOrganizationName(name: string, allNames: string[]): string {
  const normalize = (value: string) =>
    value
      .toLowerCase()
      .replace(/\b(pvt\.?|ltd\.?|limited|private|llp|inc\.?)\b/g, " ")
      .replace(/[.,]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const lower = normalize(name);
  const parts = lower.split(/\s+/).filter(Boolean);
  if (parts.length !== 1) return lower || name.trim().toLowerCase();

  const matches = [
    ...new Set(
      allNames
        .map((item) => normalize(item))
        .filter((item) => item.split(/\s+/).length >= 2 && item.split(/\s+/)[0] === lower),
    ),
  ];

  return matches.length === 1 ? (matches[0] ?? lower) : lower;
}

export function pseudonymKind(type: string): string {
  if (type === "name") return "PERSON";
  if (["organization", "employer", "school", "hospital"].includes(type)) return "ORGANIZATION";
  if (["location", "neighborhood", "hostel"].includes(type)) return "LOCATION";
  if (type === "email") return "EMAIL";
  if (type === "phone") return "PHONE";
  return "ENTITY";
}
