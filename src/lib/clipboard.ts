function copyWithFallback(value: string): void {
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const succeeded = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!succeeded) {
    throw new Error("Copy failed.");
  }
}

async function copyWithClipboardApi(value: string): Promise<void> {
  if (!navigator.clipboard?.writeText) {
    throw new Error("Clipboard API unavailable.");
  }

  await Promise.race([
    navigator.clipboard.writeText(value),
    new Promise<never>((_, reject) => {
      window.setTimeout(() => reject(new Error("Clipboard timed out.")), 400);
    }),
  ]);
}

export async function copyText(value: string): Promise<void> {
  if (!value) {
    throw new Error("Nothing to copy.");
  }

  try {
    await copyWithClipboardApi(value);
  } catch {
    copyWithFallback(value);
  }
}
