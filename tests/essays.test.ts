import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { ESSAYS } from "@/content/essays";
import { draftProblem, essayFromDraft, type EssayDraft } from "@/services/composer";
import { postsFile, toSummary } from "@/services/essayFiles";
import { newestFirst, readEssay, readSummary } from "@/services/essays";
import { EMPTY_DRAFT } from "@/hooks/useEssayComposer";
import { parseEssay, readingMinutes, slugify, summarize } from "@/utils/essayMarkup";

const draft: EssayDraft = {
  ...EMPTY_DRAFT,
  titleTe: "బంగారం, చీటీలు",
  titleEn: "Gold & chits",
  bodyTe: "మొదటి పేరా.",
  date: "2026-12-30",
};

describe("writing rules", () => {
  it("reads paragraphs, sub-headings, quotes, and line breaks", () => {
    expect(parseEssay("One\ntwo\r\n\r\n## Head\nBody\n\n\n> Quote\n> more\n\n## Last")).toEqual([
      { type: "paragraph", lines: ["One", "two"] },
      { type: "heading", lines: ["Head"] },
      { type: "paragraph", lines: ["Body"] },
      { type: "quote", lines: ["Quote", "more"] },
      { type: "heading", lines: ["Last"] },
    ]);
  });

  it("summarizes with the first paragraph, cut at a word", () => {
    expect(summarize("## Head\n\nShort text.")).toBe("Short text.");
    const long = summarize(`${"word ".repeat(60)}end`);
    expect(long.length).toBeLessThanOrEqual(171);
    expect(long.endsWith("word…")).toBe(true);
  });

  it("makes page names and reading times", () => {
    expect(slugify("  Why we give NO tips! ")).toBe("why-we-give-no-tips");
    expect(slugify("మేము")).toBe("");
    expect(readingMinutes("")).toBe(1);
    expect(readingMinutes("word ".repeat(390))).toBe(3);
  });
});

describe("the essay list", () => {
  it("leaves out entries without a page name and tolerates missing fields", () => {
    expect(readSummary({ title: { te: "x" } })).toBeNull();
    expect(readSummary({ slug: "a" })).toMatchObject({ slug: "a", minutes: 1, title: { te: "", en: "" } });
  });

  it("puts the newest first", () => {
    const list = ["2026-01-01", "2026-03-01", "2026-02-01"].flatMap((date) => readSummary({ slug: date, date }) ?? []);
    expect(newestFirst(list).map(({ date }) => date)).toEqual(["2026-03-01", "2026-02-01", "2026-01-01"]);
  });

  it("writes posts.js so that it reads back the same, without essay bodies", () => {
    const window: { TWC_POSTS?: unknown } = {};
    runInNewContext(postsFile(ESSAYS), { window });
    expect(window.TWC_POSTS).toEqual(ESSAYS.map(toSummary));
    expect(JSON.stringify(window.TWC_POSTS)).not.toContain('"body"');
  });

  it("requires a Telugu body in an essay", () => {
    expect(readEssay({ slug: "a", body: { en: "Only English" } })).toBeNull();
  });
});

describe("the composer", () => {
  it("asks for what is missing", () => {
    expect(draftProblem(draft)).toBeNull();
    expect(draftProblem({ ...draft, titleTe: " " })).toMatch(/Telugu title/);
    expect(draftProblem({ ...draft, date: "" })).toBe("Choose the date.");
  });

  it("names the page after the English title and never replaces the site's own files", () => {
    expect(essayFromDraft(draft, []).slug).toBe("gold-chits");
    expect(essayFromDraft({ ...draft, slug: "Index" }, []).slug).toBe("essay-index");
  });

  it("gives an unnamed essay a free name, and keeps the name when the same essay is published again", () => {
    const unnamed = { ...draft, titleEn: "" };
    const first = essayFromDraft(unnamed, []);
    expect(first.slug).toBe("essay-2026-12-30");
    expect(essayFromDraft(unnamed, [first]).slug).toBe("essay-2026-12-30");
    expect(essayFromDraft({ ...unnamed, titleTe: "వేరే" }, [first]).slug).toBe("essay-2026-12-30-2");
  });
});
