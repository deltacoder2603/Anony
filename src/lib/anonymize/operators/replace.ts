const FIRST = ["Asha", "Neel", "Ira", "Kabir", "Mehul", "Tara"];
const ORGS = ["Northwind Labs", "Cedar Works", "Harbor Systems", "Maple Analytics"];
const CITIES = ["a regional city", "another city", "a nearby town"];

function hash(value: string): number {
  let total = 0;
  for (let i = 0; i < value.length; i += 1) total = (total * 31 + value.charCodeAt(i)) >>> 0;
  return total;
}

export function replaceValue(type: string, original: string): string {
  const index = hash(original.toLowerCase());
  if (type === "name") return FIRST[index % FIRST.length] ?? "Asha";
  if (["organization", "employer", "school", "hospital"].includes(type)) {
    return ORGS[index % ORGS.length] ?? "Northwind Labs";
  }
  if (["location", "neighborhood"].includes(type)) return CITIES[index % CITIES.length] ?? "a regional city";
  if (type === "email") return `person${(index % 90) + 10}@example.com`;
  if (type === "phone") return `98${String(index).slice(0, 8).padEnd(8, "0")}`;
  return "[REPLACED]";
}
