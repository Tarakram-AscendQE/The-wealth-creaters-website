/** The two forms an essay's text can have: the composer's plain text, and a document made in the studio. */
import type { RichNode } from "@/types/blog";
import type { EssayText } from "@/types/essay";
import { parseEssay, shorten } from "./essayMarkup";

const EMPTY: RichNode = { type: "doc", content: [] };

function linesToNodes(lines: readonly string[]): RichNode[] {
  return lines.flatMap((line, index): RichNode[] => [
    ...(index > 0 ? [{ type: "hardBreak" }] : []),
    ...(line ? [{ type: "text", text: line }] : []),
  ]);
}

/** The text as a document, whichever form it has. */
export function toDocument(text: EssayText): RichNode {
  if (typeof text !== "string") return text;
  return {
    type: "doc",
    content: parseEssay(text).map(({ type, lines }): RichNode => {
      const content = linesToNodes(lines);
      switch (type) {
        case "heading":
          return { type: "heading", attrs: { level: 2 }, content };
        case "quote":
          return { type: "blockquote", content: [{ type: "paragraph", content }] };
        case "paragraph":
          return { type: "paragraph", content };
      }
    }),
  };
}

export function isEmptyNode(node: RichNode): boolean {
  if (node.type === "image" || node.type === "horizontalRule") return false;
  if (node.type === "text") return !node.text?.trim();
  return (node.content ?? []).every(isEmptyNode);
}

export function hasText(text: EssayText): boolean {
  return typeof text === "string" ? text.trim() !== "" : !isEmptyNode(text);
}

/** An essay's text from data that is not typed. */
export function readEssayText(value: unknown): EssayText {
  if (typeof value === "string") return value;
  return typeof value === "object" && value !== null && (value as { type?: unknown }).type === "doc"
    ? (value as RichNode)
    : EMPTY;
}

/** Web, e-mail and phone links, and addresses on this site. Never javascript: or data:. */
export function safeLink(href: unknown): string | null {
  return typeof href === "string" && /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href) ? href : null;
}

/** The address as a link: a bare domain gets https:// in front. Null when it cannot be one. */
export function linkAddress(typed: string): string | null {
  const address = typed.trim();
  if (!address || /\s/.test(address)) return null;
  return safeLink(address) ?? (/^[a-z][a-z\d+.-]*:(?!\d)/i.test(address) ? null : `https://${address}`);
}

/** An uploaded picture, or one on another secure site. */
export function safeImage(src: unknown): string | null {
  return typeof src === "string" && /^(\/uploads\/blogs\/[\w-][\w.-]*$|https:\/\/)/i.test(src) ? src : null;
}

/** The words of a document, for counting the reading time. */
export function plainText(node: RichNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return " ";
  return (node.content ?? []).map(plainText).join(node.type === "paragraph" || node.type === "heading" ? "" : " ");
}

/** The summary that the server makes of an essay's first lines when the author writes none. */
export function automaticSummary(document: RichNode): string {
  const opening = (document.content ?? []).find((node) => node.type === "paragraph" && plainText(node).trim());
  return opening ? shorten(plainText(opening)) : "";
}
