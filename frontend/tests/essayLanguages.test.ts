import { describe, expect, it } from "vitest";
import {
  isInWrongLanguage,
  isWritten,
  languageOfText,
  misplacedSide,
  moveWords,
  wordsOf,
} from "@/services/essayLanguages";
import type { BlogFields, RichNode } from "@/types/blog";
import { pageNameOf } from "@/utils/essayMarkup";

const doc = (text: string): RichNode => ({
  type: "doc",
  content: [{ type: "paragraph", content: text ? [{ type: "text", text }] : [] }],
});
const TELUGU = "ఐసిఐసిఐ డైరెక్ట్ ఈ షేర్‌కు రూ.15650 టార్గెట్ ధరను నిర్దేశించింది. SEBI, NSE, RERA.";
const empty: BlogFields = {
  slug: "",
  title: "",
  title_en: "",
  excerpt: "",
  excerpt_en: "",
  content: doc(""),
  content_en: null,
  author_name: "TWC డెస్క్",
  author_name_en: "TWC Desk",
  topic: "",
  cover_image_url: null,
  published_on: "2026-12-30",
  written_in: "te",
};

describe("the languages of an essay", () => {
  it("tells Telugu from English by the letters", () => {
    expect(languageOfText(TELUGU)).toBe("te");
    expect(languageOfText("The word మేము means we.")).toBe("en");
    expect(languageOfText("15,650 – 2026")).toBeNull();
  });

  it("does not take a title for an essay", () => {
    expect(isWritten({ ...empty, title_en: "Gold" }, "en")).toBe(false);
    expect(isWritten({ ...empty, content_en: doc("Buy slowly.") }, "en")).toBe(true);
  });

  it("finds a text on the wrong side, and moves it with its title and summary", () => {
    const essay = { ...empty, title_en: "ధర రూ.15650", excerpt_en: "సారాంశం", content_en: doc(TELUGU) };
    expect(misplacedSide(essay)).toBe("en");
    const moved: BlogFields = { ...essay, ...moveWords(essay, "en") };
    expect(wordsOf(moved, "te")).toEqual({ title: "ధర రూ.15650", excerpt: "సారాంశం", content: doc(TELUGU) });
    expect(isWritten(moved, "en")).toBe(false);
    expect(moved).toMatchObject({ title_en: "", excerpt_en: "" });
    expect(misplacedSide(moved)).toBeNull();
  });

  it("moves English out of the Telugu side too, and leaves a title that is already right", () => {
    const essay = { ...empty, title: "బంగారం", content: doc("Buy gold slowly.") };
    expect(misplacedSide(essay)).toBe("te");
    const moved: BlogFields = { ...essay, ...moveWords(essay, "te") };
    expect(moved).toMatchObject({ title: "బంగారం", title_en: "", content_en: doc("Buy gold slowly.") });
    expect(isWritten(moved, "te")).toBe(false);
  });

  it("never moves a text over another one", () => {
    const both = { ...empty, content: doc(TELUGU), content_en: doc(TELUGU) };
    expect(misplacedSide(both)).toBeNull();
    expect(isInWrongLanguage(both, "en")).toBe(true);
    expect(isInWrongLanguage(both, "te")).toBe(false);
  });
});

describe("a page name made from a title", () => {
  it("needs letters: the number in a Telugu title says nothing", () => {
    expect(pageNameOf("దివీస్ షేర్‌కు రూ.15650 ధర")).toBe("");
    expect(pageNameOf("A price target of Rs 15,650")).toBe("a-price-target-of-rs-15-650");
  });
});
