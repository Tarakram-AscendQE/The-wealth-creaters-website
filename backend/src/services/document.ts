/** The text of an essay as the studio's editor makes it (a TipTap document): checked, and read as plain text. */
import type { RichNode } from "../models/Blog.ts";

type Attributes = Readonly<Record<string, unknown>>;

const WORDS_PER_MINUTE = 130;
const SUMMARY_LENGTH = 170;
/** Deeper than any real essay; stops a document made to exhaust the server. */
const MAX_DEPTH = 24;

const isAttributes = (value: unknown): value is Attributes =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Web, e-mail and phone links, and addresses on this site. Never javascript: or data:. */
export function isSafeLink(href: unknown): href is string {
  return typeof href === "string" && /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href);
}

/** An uploaded picture, or one on another secure site. */
export function isSafeImage(src: unknown): src is string {
  return typeof src === "string" && /^(\/uploads\/blogs\/[\w-][\w.-]*$|https:\/\/)/i.test(src);
}

/** The kinds of block an essay can have, each with the attributes it keeps; null drops the block. */
const BLOCKS: Readonly<Record<string, (attributes: Attributes) => Attributes | null>> = {
  paragraph: () => ({}),
  heading: ({ level }) => ({ level: level === 3 || level === 4 ? level : 2 }),
  bulletList: () => ({}),
  orderedList: ({ start }) => (Number.isInteger(start) && start !== 1 ? { start } : {}),
  listItem: () => ({}),
  blockquote: () => ({}),
  codeBlock: () => ({}),
  horizontalRule: () => ({}),
  hardBreak: () => ({}),
  image: ({ src, alt }) => (isSafeImage(src) ? { src, alt: typeof alt === "string" ? alt.slice(0, 300) : "" } : null),
};

const MARKS: Readonly<Record<string, (attributes: Attributes) => Attributes | null>> = {
  bold: () => ({}),
  italic: () => ({}),
  underline: () => ({}),
  strike: () => ({}),
  code: () => ({}),
  link: ({ href }) => (isSafeLink(href) ? { href } : null),
};

const attributesOf = (value: Attributes): Attributes => (isAttributes(value.attrs) ? value.attrs : {});
const withAttributes = (attrs: Attributes) => (Object.keys(attrs).length > 0 ? { attrs } : {});

function cleanMarks(value: unknown): NonNullable<RichNode["marks"]> {
  if (!Array.isArray(value)) return [];
  return value.flatMap((mark: unknown) => {
    if (!isAttributes(mark) || typeof mark.type !== "string") return [];
    const attrs = MARKS[mark.type]?.(attributesOf(mark));
    return attrs ? [{ type: mark.type, ...withAttributes(attrs) }] : [];
  });
}

function cleanNodes(value: unknown, depth: number): RichNode[] {
  if (!Array.isArray(value) || depth > MAX_DEPTH) return [];
  return value.flatMap((node: unknown): RichNode[] => {
    if (!isAttributes(node) || typeof node.type !== "string") return [];
    if (node.type === "text") {
      if (typeof node.text !== "string" || !node.text) return [];
      const marks = cleanMarks(node.marks);
      return [{ type: "text", text: node.text, ...(marks.length > 0 ? { marks } : {}) }];
    }
    const attrs = BLOCKS[node.type]?.(attributesOf(node));
    if (!attrs) return [];
    const content = cleanNodes(node.content, depth + 1);
    return [{ type: node.type, ...withAttributes(attrs), ...(content.length > 0 ? { content } : {}) }];
  });
}

/** Keeps only what an essay can have. What arrives was made in a browser, so nothing in it is trusted. */
export function cleanDocument(value: unknown): RichNode {
  return { type: "doc", content: isAttributes(value) ? cleanNodes(value.content, 0) : [] };
}

export function hasImage(node: RichNode): boolean {
  return node.type === "image" || (node.content ?? []).some(hasImage);
}

function textOf(node: RichNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return " ";
  const inline = node.type === "paragraph" || node.type === "heading" || node.type === "codeBlock";
  return (node.content ?? []).map(textOf).join(inline ? "" : "\n");
}

export function documentText(document: RichNode): string {
  return textOf(document).trim();
}

export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE));
}

/** The opening paragraph, cut at a word boundary. */
export function summarize(document: RichNode): string {
  const opening = (document.content ?? []).find((node) => node.type === "paragraph" && textOf(node).trim());
  const text = opening ? textOf(opening).replace(/\s+/g, " ").trim() : "";
  if (text.length <= SUMMARY_LENGTH) return text;
  const cut = text.slice(0, SUMMARY_LENGTH);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 60 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\-–]+$/, "")}…`;
}
