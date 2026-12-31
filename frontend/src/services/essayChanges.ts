/**
 * Brings the other language of an essay up to date after a change. Only what changed is translated; every other
 * paragraph keeps the text that a person has written, or has read and corrected.
 */
import type { EssayWords, RichNode } from "@/types/blog";
import { safeImage } from "@/utils/essayDocument";

/** An essay in the language that has changed, as it was before, and in the other one, which said the same. */
interface Before {
  readonly from: EssayWords;
  readonly to: EssayWords;
}

interface EssayUpdate {
  /** What has to be translated. Null when that is nothing, as after a new number or a paragraph that is gone. */
  readonly words: EssayWords | null;
  /** The other language with the changes in it. Null when the translation does not go with what was asked. */
  readonly apply: (translated: EssayWords | null) => EssayWords | null;
}

/** Gives a block in the other language, once the new parts are translated. */
type Finish = (translated: readonly RichNode[]) => RichNode;

const BOXES: ReadonlySet<string> = new Set(["bulletList", "orderedList", "listItem", "blockquote"]);

export const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

const isLine = ({ type }: RichNode) => type === "paragraph" || type === "heading";
const isSameKind = (a: RichNode, b: RichNode) => a.type === b.type || (isLine(a) && isLine(b));
const blocksOf = (node: RichNode) => node.content ?? [];

/** Whether two texts have the same blocks in the same order, so that each block has its translation beside it. */
function goTogether(a: readonly RichNode[], b: readonly RichNode[]): boolean {
  return (
    a.length === b.length &&
    a.every((node, index) => {
      const other = b[index];
      return other !== undefined && isSameKind(node, other);
    })
  );
}

/** Numbers, code, and pictures without a description are the same in both languages. */
function hasWords(node: RichNode): boolean {
  if (node.type === "codeBlock") return false;
  if (node.type === "image") {
    const { alt, src } = node.attrs ?? {};
    return typeof alt === "string" && /\p{L}/u.test(alt) && safeImage(src) !== null;
  }
  return /\p{L}/u.test(node.text ?? "") || blocksOf(node).some(hasWords);
}

/** An edited block that needs no new translation as a whole: another look, or a list with one item changed. */
function followInside(old: RichNode, twin: RichNode, node: RichNode, fresh: RichNode[]): Finish | null {
  if (isLine(node) && isSame(old.content, node.content)) {
    return () => ({ ...node, ...(twin.content ? { content: twin.content } : {}) });
  }
  if (!BOXES.has(node.type) || !goTogether(blocksOf(old), blocksOf(twin))) return null;
  const parts = follow(blocksOf(old), blocksOf(twin), blocksOf(node), fresh);
  return (translated) => ({ ...node, content: parts.map((part) => part(translated)) });
}

/** The blocks of `now` in the other language. What has to be translated for them is added to `fresh`. */
function follow(
  before: readonly RichNode[],
  twins: readonly RichNode[],
  now: readonly RichNode[],
  fresh: RichNode[],
): Finish[] {
  const free = new Map(before.map((node, index) => [index, JSON.stringify(node)]));
  // A block that is unchanged keeps its translation, also when it stands somewhere else now.
  const places = now.map((node) => {
    const text = JSON.stringify(node);
    const place = [...free].find(([, old]) => old === text)?.[0];
    if (place !== undefined) free.delete(place);
    return place;
  });
  let last = -1;
  return now.map((node, index): Finish => {
    const place = places[index];
    const kept = place === undefined ? undefined : twins[place];
    if (place !== undefined && kept) {
      last = place;
      return () => kept;
    }
    // An edited block stands where the old one was: after the block that was before it.
    const [old, twin] = [before[last + 1], twins[last + 1]];
    if (old && twin && free.has(last + 1) && isSameKind(old, node)) {
      last += 1;
      free.delete(last);
      const finish = followInside(old, twin, node, fresh);
      if (finish) return finish;
    }
    if (!hasWords(node)) return () => node;
    const position = fresh.push(node) - 1;
    return (translated) => translated[position] ?? node;
  });
}

/** Null when the paragraphs of the two languages do not go together, so only the whole text can be translated. */
export function updateOf({ from, to }: Before, now: EssayWords): EssayUpdate | null {
  const fresh: RichNode[] = [];
  let parts: Finish[] | null = null;
  if (!isSame(from.content, now.content)) {
    if (!goTogether(blocksOf(from.content), blocksOf(to.content))) return null;
    parts = follow(blocksOf(from.content), blocksOf(to.content), blocksOf(now.content), fresh);
  }
  // A title that is being written again has nothing to translate yet.
  const newTitle = now.title.trim() && now.title !== from.title ? now.title : "";
  const newExcerpt = now.excerpt !== from.excerpt ? now.excerpt.trim() : "";
  const words = { title: newTitle, excerpt: newExcerpt, content: { type: "doc", content: fresh } };
  return {
    words: newTitle || newExcerpt || fresh.length > 0 ? words : null,
    apply: (translated) => {
      const blocks = translated ? blocksOf(translated.content) : [];
      if (blocks.length !== fresh.length) return null;
      return {
        title: newTitle && translated ? translated.title : to.title,
        excerpt: now.excerpt === from.excerpt ? to.excerpt : newExcerpt && translated ? translated.excerpt : "",
        content: parts ? { type: "doc", content: parts.map((part) => part(blocks)) } : to.content,
      };
    },
  };
}
