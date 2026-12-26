/** Offers text as a file download. Returns false when the browser blocks it. */
export function downloadText(name: string, text: string): boolean {
  try {
    const link = document.createElement("a");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60_000);
    return true;
  } catch {
    return false;
  }
}

/** Selects the text of a box and copies it. The text stays selected, to be copied by hand if this fails. */
export async function copyFrom(box: HTMLTextAreaElement): Promise<boolean> {
  box.select();
  try {
    await navigator.clipboard.writeText(box.value);
    return true;
  } catch {
    return false;
  }
}
