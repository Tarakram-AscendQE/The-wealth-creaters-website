import { describe, expect, it, vi } from "vitest";
import type { RichNode } from "../src/models/Blog.ts";
import { readTags, splitLong, translateEssay, withTags } from "../src/services/translation.ts";
import { TEXT_MAX, type Translate } from "../src/services/translator.ts";

const text = (value: string, ...marks: NonNullable<RichNode["marks"]>): RichNode => ({
  type: "text",
  text: value,
  ...(marks.length > 0 ? { marks } : {}),
});
const paragraph = (...content: RichNode[]): RichNode => ({ type: "paragraph", content });
const doc = (...content: RichNode[]): RichNode => ({ type: "doc", content });
const bold = { type: "bold" };
const link = { type: "link", attrs: { href: "https://www.sebi.gov.in/" } };

/** Translates with a list of known sentences, and shouts the rest. */
const dictionary =
  (words: Readonly<Record<string, string>>): Translate =>
  (texts) =>
    Promise.resolve(texts.map((value) => words[value] ?? value.toUpperCase()));
const translateDocument = async (content: RichNode, translate: Translate) =>
  (await translateEssay({ title: "", excerpt: "", content }, "te", translate)).content;

describe("translating an essay", () => {
  it("translates the title, the summary and every kind of text in one request, and keeps the form", async () => {
    const translate = vi.fn(dictionary({}));
    const list: RichNode = { type: "bulletList", content: [{ type: "listItem", content: [paragraph(text("one"))] }] };
    const picture = { type: "image", attrs: { src: "/uploads/blogs/a.png", alt: "a chart" } };
    const code: RichNode = { type: "codeBlock", content: [text("price = weight")] };
    const result = await translateEssay(
      {
        title: "Gold",
        excerpt: "In short",
        content: doc(
          { type: "heading", attrs: { level: 3 }, content: [text("head")] },
          list,
          picture,
          code,
          paragraph(),
        ),
      },
      "en",
      translate,
    );
    expect(result).toEqual({
      title: "GOLD",
      excerpt: "IN SHORT",
      content: doc(
        { type: "heading", attrs: { level: 3 }, content: [text("HEAD")] },
        { type: "bulletList", content: [{ type: "listItem", content: [paragraph(text("ONE"))] }] },
        { type: "image", attrs: { src: "/uploads/blogs/a.png", alt: "A CHART" } },
        code,
        paragraph(),
      ),
    });
    expect(translate).toHaveBeenCalledTimes(1);
    expect(translate).toHaveBeenCalledWith(expect.any(Array), "en");
  });

  it("keeps links and bold words on the right words when their order changes", async () => {
    const sentence = paragraph(
      text("Check the "),
      text("hallmark", bold),
      text(" and "),
      text("SEBI", link),
      text("."),
    );
    const translated = await translateDocument(
      doc(sentence),
      dictionary({ "Check the <b1>hallmark</b1> and <b3>SEBI</b3>.": "<b3>సెబీ</b3>ని, <b1>హాల్‌మార్క్</b1>ని చూడండి." }),
    );
    expect(translated).toEqual(doc(paragraph(text("సెబీ", link), text("ని, "), text("హాల్‌మార్క్", bold), text("ని చూడండి."))));
  });

  it("never loses a link when the translator breaks the tags", async () => {
    const sentence = paragraph(text("Read "), text("this", link), text(" now"));
    for (const broken of ["చదవండి", "<b1>ఇది", "<b1>ఇది</b1> <b1>ఇది</b1>", "<b1><b7>ఇది</b7></b1>"]) {
      const translated = await translateDocument(doc(sentence), dictionary({ "Read <b1>this</b1> now": broken }));
      expect(translated, broken).toEqual(doc(paragraph(text("READ "), text("THIS", link), text(" NOW"))));
    }
  });

  it("leaves code, numbers and line breaks as they are", async () => {
    const code = { type: "code" };
    const content = doc(
      paragraph(text("Type "), text("npm start", code), { type: "hardBreak" }, text("2026 – 2027")),
      paragraph(text("whole", code)),
    );
    const translated = await translateDocument(
      content,
      dictionary({ "Type <b1>npm start</b1>": "<b1>ఎన్పీఎం</b1> రాయండి" }),
    );
    expect(translated).toEqual(
      doc(
        paragraph(text("npm start", code), text(" రాయండి"), { type: "hardBreak" }, text("2026 – 2027")),
        paragraph(text("whole", code)),
      ),
    );
  });

  it("cuts texts that are too long for the translator between sentences", async () => {
    expect(splitLong("One. Two. Three.", 10)).toEqual(["One. Two.", "Three."]);
    expect(splitLong("aaaa bbbb cccc", 6)).toEqual(["aaaa", "bbbb", "cccc"]);
    expect(splitLong("aaaaaaaa", 3)).toEqual(["aaa", "aaa", "aa"]);

    const sentence = "Money saved every month grows. ";
    const long = paragraph(text(sentence.repeat(300)), text("bold", bold));
    const lengths: number[] = [];
    const translated = await translateDocument(doc(long), (texts) => {
      lengths.push(...texts.map((value) => value.length));
      return Promise.resolve([...texts]);
    });
    expect(Math.max(...lengths)).toBeLessThanOrEqual(TEXT_MAX);
    expect(translated).toEqual(doc(long));
  });

  it("reads only tags that it wrote", () => {
    const runs = [
      { text: "a ", marks: [] },
      { text: "b", marks: [bold] },
    ];
    expect(withTags(runs)).toBe("a <b1>b</b1>");
    expect(readTags("<b1>బి</b1> ఎ", runs)?.filter(({ text: value }) => value)).toEqual([
      { text: "బి", marks: [bold] },
      { text: " ఎ", marks: [] },
    ]);
    expect(readTags("<b0>ఎ</b0> <b1>బి</b1>", runs)).toEqual(null);
    expect(readTags("<b9>ఎ</b9>", runs)).toBeNull();
  });
});
