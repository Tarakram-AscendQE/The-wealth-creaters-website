import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { ESSAYS } from "@/content/essays";
import { builtInEssays, renderBlogList, renderBlogPage, renderSitemap } from "@/entry-server";
import { essayOfBlog, studioHeading } from "@/services/blogEssays";
import { relatedEssays, searchEssays } from "@/services/essays";
import type { Blog, RichNode } from "@/types/blog";
import { linkAddress, toDocument } from "@/utils/essayDocument";
import { visiblePages } from "@/utils/visiblePages";

const TEMPLATE = `<!doctype html>
<html lang="te" data-lang="te"><head><!--app-head--></head>
<body><div id="root"><!--app-html--></div><!--app-data--></body></html>`;

const text = (value: string, ...marks: NonNullable<RichNode["marks"]>): RichNode => ({
  type: "text",
  text: value,
  ...(marks.length > 0 ? { marks } : {}),
});
const block = (type: string, content: readonly RichNode[], attrs?: RichNode["attrs"]): RichNode => ({
  type,
  content,
  ...(attrs ? { attrs } : {}),
});
const doc = (...content: RichNode[]): RichNode => ({ type: "doc", content });

const blog: Blog = {
  blog_id: 7,
  slug: "gold",
  title: "బంగారం",
  title_en: "Gold",
  excerpt: "సారాంశం",
  excerpt_en: "Summary",
  content: doc(block("paragraph", [text("మొదటి పేరా")])),
  content_en: null,
  has_english: false,
  author_name: "TWC డెస్క్",
  author_name_en: "TWC Desk",
  topic: "personal-finance",
  cover_image_url: null,
  published_on: "2026-12-29",
  written_in: "te",
  minutes: 1,
  is_sample: false,
};
const page = (changes: Partial<Blog>) => renderBlogPage(TEMPLATE, { ...blog, ...changes });
const pageOf = (...content: RichNode[]) => page({ content: doc(...content) });

describe("an essay from the studio", () => {
  it("says which of the two languages is a translation", () => {
    const both = { content_en: doc(block("paragraph", [text("First paragraph")])), has_english: true };
    const [fromTelugu, fromEnglish] = ["Translated from the Telugu original.", "ఇంగ్లీష్ మూలం నుంచి తెలుగులోకి అనువదించినది."];
    const teluguFirst = page(both);
    expect(teluguFirst).toContain(fromTelugu);
    expect(teluguFirst).not.toContain(fromEnglish);
    const englishFirst = page({ ...both, written_in: "en" });
    expect(englishFirst).toContain(fromEnglish);
    expect(englishFirst).not.toContain(fromTelugu);
    expect(page({ written_in: "en" })).not.toContain(fromEnglish);
  });

  it("shows every kind of formatting the editor has", () => {
    const html = pageOf(
      block("heading", [text("One")], { level: 2 }),
      block("heading", [text("Two")], { level: 3 }),
      block("heading", [text("Three")], { level: 4 }),
      block("paragraph", [
        text("bold", { type: "bold" }),
        text("both", { type: "bold" }, { type: "italic" }),
        { type: "hardBreak" },
        text("link", { type: "link", attrs: { href: "https://www.sebi.gov.in/" } }),
      ]),
      block("orderedList", [block("listItem", [block("paragraph", [text("first")])])], { start: 3 }),
      block("bulletList", [block("listItem", [block("paragraph", [text("point")])])]),
      block("blockquote", [block("paragraph", [text("quote")])]),
      block("codeBlock", [text("a < b")]),
      { type: "horizontalRule" },
      { type: "image", attrs: { src: "/uploads/blogs/a.webp", alt: 'A "chart"' } },
    );
    expect(html).toMatch(/<h2 class="[^"]+">One<\/h2>/);
    expect(html).toMatch(/<h3 class="[^"]+">Two<\/h3>/);
    expect(html).toMatch(/<h4 class="[^"]+">Three<\/h4>/);
    expect(html).toContain("<strong>bold</strong><strong><em>both</em></strong><br/>");
    expect(html).toMatch(/<a href="https:\/\/www\.sebi\.gov\.in\/" class="[^"]+" target="_blank" rel="noopener">link/);
    expect(html).toMatch(/<ol class="[^"]+" start="3"><li><p class="[^"]+">first<\/p><\/li><\/ol>/);
    expect(html).toMatch(/<ul class="[^"]+"><li><p class="[^"]+">point/);
    expect(html).toMatch(/<blockquote class="[^"]+"><p class="[^"]+">quote/);
    expect(html).toMatch(/<pre class="[^"]+"><code>a &lt; b<\/code><\/pre>/);
    expect(html).toMatch(/<hr class/);
    expect(html).toMatch(/<img src="\/uploads\/blogs\/a\.webp" alt="A &quot;chart&quot;" loading="lazy"/);
  });

  it("never shows a dangerous link, picture, or unknown part", () => {
    // Without the essay's data, which carries the document as text and is never run.
    const visible = pageOf(
      block("paragraph", [text("press", { type: "link", attrs: { href: "javascript:alert(1)" } })]),
      { type: "image", attrs: { src: "data:text/html,x" } },
      { type: "image", attrs: { src: "/uploads/blogs/../../api" } },
      block("script", [text("alert(2)")]),
      block("paragraph", [text("<img src=x onerror=alert(3)>")]),
    ).replace(/<script type="application\/json"[\s\S]*?<\/script>/, "");
    expect(visible).toContain(">press</p>");
    expect(visible).not.toMatch(/javascript:|data:text|\.\.\/|alert\(2\)|<img/);
    expect(visible).toContain("&lt;img src=x");
  });

  it("leaves out the empty lines of the editor", () => {
    expect(pageOf(block("paragraph", [text("a")]), block("paragraph", []))).not.toMatch(/<p class="[^"]*"><\/p>/);
  });

  it("uses the cover in link previews, and the site's picture without one", () => {
    expect(page({ cover_image_url: "/uploads/blogs/c.webp" })).toContain(
      'property="og:image" content="https://thewealthcreaters.org/uploads/blogs/c.webp"',
    );
    expect(page({ cover_image_url: "https://pictures.example/c.webp" })).toContain(
      'property="og:image" content="https://pictures.example/c.webp"',
    );
    expect(page({})).toContain('content="https://thewealthcreaters.org/assets/og-image.jpg"');
  });

  it("says when there is no translation", () => {
    expect(page({})).toContain("The English translation of this essay is on its way.");
    expect(page({ content_en: blog.content })).toContain("Translated from the Telugu original.");
  });
});

describe("an essay in the studio's list", () => {
  it("goes by its English heading, and by the Telugu one until there is a translation", () => {
    expect(studioHeading({ title: "మేము టిప్స్ ఎందుకు ఇవ్వము", title_en: "Why we give no tips" })).toEqual({
      title: "Why we give no tips",
      language: "en",
    });
    expect(studioHeading({ title: "మేము టిప్స్ ఎందుకు ఇవ్వము", title_en: "" })).toEqual({
      title: "మేము టిప్స్ ఎందుకు ఇవ్వము",
      language: "te",
    });
  });
});

describe("the repository's essays in the database", () => {
  it("come out exactly as they went in", () => {
    const essays = builtInEssays();
    expect(essays.map(({ slug }) => slug)).toEqual(ESSAYS.map(({ slug }) => slug));
    essays.forEach((stored, index) => {
      const { body, ...summary } = ESSAYS[index] ?? {};
      const { body: shown, ...details } = essayOfBlog({ ...stored, minutes: ESSAYS[index]?.minutes ?? 0 });
      expect(details).toEqual(summary);
      expect(shown).toEqual({ te: toDocument(body?.te ?? ""), en: toDocument(body?.en ?? "") });
    });
  });

  it("are listed in blog/posts.js without their text", () => {
    const window: { TWC_POSTS?: unknown } = {};
    runInNewContext(renderBlogList([{ ...blog, cover_image_url: "/uploads/blogs/c.webp" }]), { window });
    expect(window.TWC_POSTS).toEqual([
      {
        slug: "gold",
        date: "2026-12-29",
        title: { te: "బంగారం", en: "Gold" },
        summary: { te: "సారాంశం", en: "Summary" },
        author: { te: "TWC డెస్క్", en: "TWC Desk" },
        subject: "personal-finance",
        minutes: 1,
        cover: "/uploads/blogs/c.webp",
      },
    ]);
  });

  it("are in the sitemap", () => {
    expect(renderSitemap(["gold"])).toContain("<loc>https://thewealthcreaters.org/blog/gold.html</loc>");
  });
});

describe("finding essays", () => {
  it("searches both languages, the subject and the author, for every word", () => {
    const slugs = (typed: string) => searchEssays(ESSAYS, typed).map(({ slug }) => slug);
    expect(slugs("  ")).toHaveLength(ESSAYS.length);
    expect(slugs("bhogapuram")).toEqual(["bhogapuram-visakhapatnam-real-estate"]);
    expect(slugs("విశాఖపట్టణం")).toEqual(["bhogapuram-visakhapatnam-real-estate"]);
    expect(slugs("REAL estate")).toEqual(["bhogapuram-visakhapatnam-real-estate"]);
    expect(slugs("bhogapuram laurus")).toEqual([]);
  });

  it("suggests three others, of the same subject first", () => {
    const essay = ESSAYS.find(({ slug }) => slug === "viyash-scientific-next-laurus-labs");
    if (!essay) throw new Error("missing essay");
    const related = relatedEssays(essay, ESSAYS);
    expect(related).toHaveLength(3);
    expect(related.every(({ subject }) => subject === "stock-markets")).toBe(true);
    expect(relatedEssays(essay, [essay])).toEqual([]);
  });

  it("numbers the pages, leaving out those far away", () => {
    expect(visiblePages(1, 2)).toEqual([1, 2]);
    expect(visiblePages(1, 9)).toEqual([1, 2, null, 9]);
    expect(visiblePages(4, 9)).toEqual([1, 2, 3, 4, 5, null, 9]);
    expect(visiblePages(5, 9)).toEqual([1, null, 4, 5, 6, null, 9]);
  });
});

describe("a link typed in the editor", () => {
  it.each([
    ["sebi.gov.in", "https://sebi.gov.in"],
    [" https://x.org/a ", "https://x.org/a"],
    ["localhost:5000/x", "https://localhost:5000/x"],
    ["mailto:a@b.org", "mailto:a@b.org"],
    ["tel:1930", "tel:1930"],
    ["/blog/", "/blog/"],
    ["javascript:alert(1)", null],
    ["data:text/html,x", null],
    ["two words", null],
    ["", null],
  ])("%j becomes %j", (typed, address) => {
    expect(linkAddress(typed)).toBe(address);
  });
});
