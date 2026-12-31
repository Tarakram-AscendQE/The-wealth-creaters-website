import { describe, expect, it } from "vitest";
import { updateOf } from "@/services/essayChanges";
import type { EssayWords, RichNode } from "@/types/blog";
import { automaticSummary } from "@/utils/essayDocument";

const p = (text: string): RichNode => ({ type: "paragraph", ...(text ? { content: [{ type: "text", text }] } : {}) });
const h = (text: string): RichNode => ({ ...p(text), type: "heading", attrs: { level: 2 } });
const list = (...items: string[]): RichNode => ({
  type: "bulletList",
  content: items.map((item) => ({ type: "listItem", content: [p(item)] })),
});
const picture = (alt: string): RichNode => ({ type: "image", attrs: { src: "/uploads/blogs/a.webp", alt } });
const words = (title: string, ...content: RichNode[]): EssayWords => ({
  title,
  excerpt: "",
  content: { type: "doc", content },
});

/** Stands in for Google: marks what it was given, so that a test sees what was translated and what was kept. */
const translated = (node: RichNode): RichNode => ({
  ...node,
  ...(node.text ? { text: `<${node.text}>` } : {}),
  ...(node.content ? { content: node.content.map(translated) } : {}),
});
function update(from: EssayWords, to: EssayWords, now: EssayWords) {
  const changes = updateOf({ from, to }, now);
  if (!changes) return null;
  const { words: asked } = changes;
  const answer = asked && {
    title: asked.title && `<${asked.title}>`,
    excerpt: asked.excerpt && `<${asked.excerpt}>`,
    content: translated(asked.content),
  };
  return { asked, result: changes.apply(answer) };
}

const english = words("Gold", h("Why"), p("Buy slowly."), list("One", "Two"), p("The end."));
const telugu = words("బంగారం", h("ఎందుకు"), p("నెమ్మదిగా కొనండి."), list("ఒకటి", "రెండు"), p("ముగింపు."));
const [why, buy, both, end] = english.content.content ?? [];
const [whyTe, buyTe, bothTe, endTe] = telugu.content.content ?? [];
const nodes = (...content: (RichNode | undefined)[]) => content.filter((node) => node !== undefined);

describe("putting the changes of one language into the other", () => {
  it("translates an edited paragraph and keeps the others", () => {
    const now = words("Gold", ...nodes(why, p("Buy slowly. 111"), both, end));
    const { asked, result } = update(english, telugu, now) ?? {};
    expect(asked).toEqual(words("", p("Buy slowly. 111")));
    expect(result).toEqual(words("బంగారం", ...nodes(whyTe, p("<Buy slowly. 111>"), bothTe, endTe)));
  });

  it("works from Telugu to English as well", () => {
    const now = words("బంగారం", ...nodes(whyTe, buyTe, bothTe, p("ముగింపు. 222")));
    expect(update(telugu, english, now)?.result).toEqual(words("Gold", ...nodes(why, buy, both, p("<ముగింపు. 222>"))));
  });

  it("takes over a number, a picture and a deleted paragraph without the translator", () => {
    const now = words("Gold", ...nodes(why, p("111"), picture(""), both, end));
    expect(update(english, telugu, now)).toEqual({
      asked: null,
      result: words("బంగారం", ...nodes(whyTe, p("111"), picture(""), bothTe, endTe)),
    });
  });

  it("keeps the translation of a paragraph that was moved, or was made a heading", () => {
    const now = words("Gold", ...nodes(end, why, h("Buy slowly."), both));
    expect(update(english, telugu, now)).toEqual({
      asked: null,
      result: words("బంగారం", ...nodes(endTe, whyTe, h("నెమ్మదిగా కొనండి."), bothTe)),
    });
  });

  it("translates only the item that changed in a list, also after a new paragraph", () => {
    const now = words("Gold", ...nodes(why, p("New."), buy, list("One", "Two and a half", "Three"), end));
    const { asked, result } = update(english, telugu, now) ?? {};
    expect(asked?.content.content).toEqual([
      p("New."),
      p("Two and a half"),
      { type: "listItem", content: [p("Three")] },
    ]);
    expect(result?.content.content).toEqual(
      nodes(whyTe, p("<New.>"), buyTe, list("ఒకటి", "<Two and a half>", "<Three>"), endTe),
    );
  });

  it("translates a new title or summary, and leaves the text alone", () => {
    const now = { ...english, title: "Gold and chits", excerpt: "In short." };
    expect(update(english, telugu, now)?.result).toEqual({
      ...telugu,
      title: "<Gold and chits>",
      excerpt: "<In short.>",
    });
    const own = { from: { ...english, excerpt: "In short." }, to: { ...telugu, excerpt: "క్లుప్తంగా." } };
    expect(update(own.from, own.to, { ...own.from, title: "Gold 2" })?.result?.excerpt).toBe("క్లుప్తంగా.");
    expect(update(own.from, own.to, { ...own.from, excerpt: "" })?.result?.excerpt).toBe("");
  });

  it("does not guess when the paragraphs do not go together", () => {
    const shorter = words("బంగారం", ...nodes(whyTe, buyTe));
    expect(update(english, shorter, words("Gold", ...nodes(why, buy, both)))).toBeNull();
    // A new title needs no paragraphs.
    expect(update(english, shorter, { ...english, title: "Chits" })?.result).toEqual({ ...shorter, title: "<Chits>" });
  });

  it("refuses a translation with a part missing", () => {
    const changes = updateOf({ from: english, to: telugu }, words("Gold", p("One."), p("Two.")));
    expect(changes?.apply(words("", p("ఒకటి.")))).toBeNull();
    expect(changes?.apply(null)).toBeNull();
  });
});

describe("the summary that the server makes", () => {
  it("is the first paragraph, cut between words", () => {
    const text = automaticSummary({ type: "doc", content: [h("Head"), p(" "), p(`${"word ".repeat(60)}end`)] });
    expect(text).toMatch(/word…$/);
    expect(text.length).toBeLessThanOrEqual(171);
    const broken = {
      type: "paragraph",
      content: [...(p("One").content ?? []), { type: "hardBreak" }, ...(p("two").content ?? [])],
    };
    expect(automaticSummary({ type: "doc", content: [broken] })).toBe("One two");
    expect(automaticSummary({ type: "doc", content: [h("Head")] })).toBe("");
  });
});
