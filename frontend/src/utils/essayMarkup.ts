/**
 * The composer's writing rules:
 *   blank line        new paragraph
 *   ## at the start   sub-heading
 *   >  at the start   pull-quote
 */
export interface EssayBlock {
  readonly type: "paragraph" | "heading" | "quote";
  /** Lines of the block; a single line break inside a block is kept. */
  readonly lines: readonly string[];
}

const WORDS_PER_MINUTE = 130;

function chunks(text: string): string[] {
  return text
    .replace(/\r/g, "")
    .trim()
    .split(/\n[ \t]*\n+/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
}

export function parseEssay(text: string): EssayBlock[] {
  return chunks(text).flatMap((chunk): EssayBlock[] => {
    if (chunk.startsWith("##")) {
      const [first = "", ...rest] = chunk.split("\n");
      const heading: EssayBlock = { type: "heading", lines: [first.replace(/^##\s*/, "")] };
      const body = rest.join("\n").trim();
      return body ? [heading, { type: "paragraph", lines: body.split("\n") }] : [heading];
    }
    if (chunk.startsWith(">")) return [{ type: "quote", lines: chunk.replace(/^>\s?/gm, "").split("\n") }];
    return [{ type: "paragraph", lines: chunk.split("\n") }];
  });
}

export function readingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** The opening paragraph, cut at a word boundary. */
export function summarize(text: string): string {
  return shorten(chunks(text).find((chunk) => !/^(##|>)/.test(chunk)) ?? "");
}

/** The start of a paragraph as a summary (as in backend/src/services/document.ts). */
export function shorten(paragraph: string, max = 170): string {
  const flat = paragraph.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 60 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\-–]+$/, "")}…`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/** A page name from a title. Empty for a Telugu title with a number in it: the number alone says nothing. */
export function pageNameOf(title: string): string {
  const name = slugify(title);
  return /[a-z]/.test(name) ? name : "";
}
