/** Translates an essay and keeps its form: headings, lists, pictures, links, and bold and italic words. */
import type { RichNode } from "../models/Blog.ts";
import { TEXT_MAX, type Language, type Translate } from "./translator.ts";

/** The parts of an essay that are translated. */
export interface EssayWords {
  readonly title: string;
  readonly excerpt: string;
  readonly content: RichNode;
}

/** Words that look the same, such as a link or a bold word. */
interface Run {
  readonly text: string;
  readonly marks: NonNullable<RichNode["marks"]>;
}

/** Collects the texts first, so that the whole essay is one request, and hands each its translation afterwards. */
class Batch {
  readonly #texts: string[] = [];
  #answers: readonly string[] = [];

  /** Returns how to get the translation once the batch has been sent. */
  add(text: string): () => string {
    // Numbers, dashes and the like are the same in both languages.
    if (!/\p{L}/u.test(text)) return () => text;
    const [, before = "", words = "", after = ""] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text) ?? [];
    const places = splitLong(words).map((part) => this.#texts.push(part) - 1);
    return () => before + places.map((place) => this.#answers[place] ?? "").join(" ") + after;
  }

  async send(translate: Translate, to: Language): Promise<void> {
    this.#answers = await translate(this.#texts, to);
  }
}

/** Parts that are short enough for the translator, cut between sentences, or else between words. */
export function splitLong(text: string, max = TEXT_MAX): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > max) {
    const start = rest.slice(0, max);
    const sentence = Math.max(...[". ", "? ", "! ", "\n"].map((end) => start.lastIndexOf(end)));
    const cut = sentence > 0 ? sentence + 1 : start.lastIndexOf(" ") > 0 ? start.lastIndexOf(" ") : max;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return [...parts, rest];
}

const sameMarks = (a: Run["marks"], b: Run["marks"]) => JSON.stringify(a) === JSON.stringify(b);

function runsOf(nodes: readonly RichNode[]): Run[] {
  const runs: Run[] = [];
  for (const { text = "", marks = [] } of nodes) {
    const last = runs.at(-1);
    if (last && sameMarks(last.marks, marks)) runs[runs.length - 1] = { text: last.text + text, marks };
    else runs.push({ text, marks });
  }
  return runs;
}

const toNodes = (runs: readonly Run[]): RichNode[] =>
  runs
    .filter(({ text }) => text)
    .map(({ text, marks }) => ({ type: "text", text, ...(marks.length > 0 ? { marks } : {}) }));

const isCode = ({ marks }: Run) => marks.some(({ type }) => type === "code");

/** The sentence with numbered tags around its marked words. Word order differs, so the tags show where they went. */
export function withTags(runs: readonly Run[]): string {
  return runs.map(({ text, marks }, index) => (marks.length > 0 ? `<b${index}>${text}</b${index}>` : text)).join("");
}

/** The runs of a translated sentence; null when a tag was lost, repeated or put inside another. */
export function readTags(translated: string, runs: readonly Run[]): Run[] | null {
  const result: Run[] = [];
  const missing = new Set(runs.flatMap(({ marks }, index) => (marks.length > 0 ? [index] : [])));
  let end = 0;
  for (const match of translated.matchAll(/<b(\d+)>([^<]*)<\/b\1>/g)) {
    const run = runs[Number(match[1])];
    if (!run || !missing.delete(Number(match[1]))) return null;
    result.push(
      { text: translated.slice(end, match.index), marks: [] },
      { text: isCode(run) ? run.text : (match[2] ?? ""), marks: run.marks },
    );
    end = match.index + match[0].length;
  }
  result.push({ text: translated.slice(end), marks: [] });
  const leftOver = result.some(({ text, marks }) => marks.length === 0 && /<\/?b\d+>/.test(text));
  return missing.size > 0 || leftOver ? null : result;
}

/** One line of a paragraph or heading. */
function addLine(batch: Batch, nodes: readonly RichNode[]): () => RichNode[] {
  const runs = runsOf(nodes);
  // Each run on its own reads less well, but never loses a link: for one run, a long line, and when tags are lost.
  const separately = () => {
    const texts = runs.map((run) => (isCode(run) ? () => run.text : batch.add(run.text)));
    return () => toNodes(runs.map(({ marks }, index) => ({ text: texts[index]?.() ?? "", marks })));
  };
  const tagged = withTags(runs);
  if (runs.length <= 1 || tagged.length > TEXT_MAX) return separately();
  const together = batch.add(tagged);
  const spare = separately();
  return () => {
    const read = readTags(together(), runs);
    return read ? toNodes(read) : spare();
  };
}

function addNode(batch: Batch, node: RichNode): () => RichNode {
  const { content = [] } = node;
  if (node.type === "codeBlock") return () => node;
  if (node.type === "image") {
    const alt = batch.add(typeof node.attrs?.alt === "string" ? node.attrs.alt : "");
    return () => ({ ...node, attrs: { ...node.attrs, alt: alt() } });
  }
  if (node.type !== "paragraph" && node.type !== "heading") {
    const children = content.map((child) => addNode(batch, child));
    return () => (children.length > 0 ? { ...node, content: children.map((child) => child()) } : node);
  }
  // Text between line breaks is translated line by line; the breaks stay where they are.
  const parts: (() => RichNode[])[] = [];
  let line: RichNode[] = [];
  const endLine = () => {
    if (line.length > 0) parts.push(addLine(batch, line));
    line = [];
  };
  for (const child of content) {
    if (child.type === "text") {
      line.push(child);
      continue;
    }
    endLine();
    const other = addNode(batch, child);
    parts.push(() => [other()]);
  }
  endLine();
  return () => (parts.length > 0 ? { ...node, content: parts.flatMap((part) => part()) } : node);
}

export async function translateEssay(essay: EssayWords, to: Language, translate: Translate): Promise<EssayWords> {
  const batch = new Batch();
  const title = batch.add(essay.title);
  const excerpt = batch.add(essay.excerpt);
  const content = addNode(batch, essay.content);
  await batch.send(translate, to);
  return { title: title(), excerpt: excerpt(), content: content() };
}
