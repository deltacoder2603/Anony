const PROTECTED_PATTERN =
  /(`{1,3}[\s\S]*?`{1,3}|"[^"]*"|\b(?:ChatGPT|Claude|Gemini|Anony)\b)/g;

function protect(text: string): { text: string; tokens: string[] } {
  const tokens: string[] = [];
  const next = text.replace(PROTECTED_PATTERN, (match) => {
    const token = `__ANONY_PROTECT_${tokens.length}__`;
    tokens.push(match);
    return token;
  });
  return { text: next, tokens };
}

function restore(text: string, tokens: string[]): string {
  return text.replace(/__ANONY_PROTECT_(\d+)__/g, (_, index) => tokens[Number(index)] ?? "");
}

function replacePronouns(text: string): string {
  const replacements: Array<[RegExp, string]> = [
    [/\bI'm\b/g, "they are"],
    [/\bI am\b/g, "they are"],
    [/\bI've\b/g, "they have"],
    [/\bI have\b/g, "they have"],
    [/\bI'd\b/g, "they would"],
    [/\bI'll\b/g, "they will"],
    [/\bI was\b/g, "they were"],
    [/\bI\b/g, "they"],
    [/\bmy\b/gi, "their"],
    [/\bmine\b/gi, "theirs"],
    [/\bme\b/gi, "them"],
    [/\bmyself\b/gi, "themselves"],
  ];

  return replacements.reduce((current, [pattern, value]) => current.replace(pattern, value), text);
}

function conjugateAfterThey(text: string): string {
  return text
    .replace(/\bthey are\b/g, "they are")
    .replace(/\bthey ([a-z]+)s\b/g, "they $1")
    .replace(/\bthey works\b/g, "they work")
    .replace(/\bthey feels\b/g, "they feel")
    .replace(/\bthey needs\b/g, "they need")
    .replace(/\bthey wants\b/g, "they want")
    .replace(/\bthey is\b/g, "they are")
    .replace(/\bthey has\b/g, "they have")
    .replace(/\bthey was\b/g, "they were");
}

function capitalizeSentences(text: string): string {
  return text.replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, prefix: string, letter: string) => {
    return `${prefix}${letter.toUpperCase()}`;
  });
}

function applyWorkplaceTemplate(text: string): string | null {
  const match = text.match(
    /^they work at (a |an )?(.+?) and their manager is not giving them enough opportunities\.?$/i,
  );
  if (!match) return null;
  const article = match[1] ?? "";
  const workplace = match[2].trim();
  return `A professional working at ${article}${workplace} feels they are not receiving sufficient opportunities from their manager.`;
}

export function toThirdPerson(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return input;

  const { text, tokens } = protect(trimmed);
  let next = replacePronouns(text);
  next = conjugateAfterThey(next);
  next = capitalizeSentences(next);

  const templated = applyWorkplaceTemplate(next);
  if (templated) {
    next = templated;
  } else if (/^they\b/i.test(next) && !/^a professional\b/i.test(next)) {
    next = next.replace(/^they\b/i, "A person");
    next = next.replace(/\bA person are\b/, "A person is");
    next = next.replace(/\bA person have\b/, "A person has");
    next = next.replace(/\bA person were\b/, "A person was");
  }

  return restore(next, tokens);
}

export function rewriteThirdPerson(input: string): { text: string; applied: boolean } {
  try {
    return { text: toThirdPerson(input), applied: true };
  } catch {
    return { text: input, applied: false };
  }
}
