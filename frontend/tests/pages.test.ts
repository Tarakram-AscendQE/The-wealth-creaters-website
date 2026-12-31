import { describe, expect, it } from "vitest";
import { filesToWrite } from "@/entry-server";
import { ESSAYS } from "@/content/essays";
import { isPageTemplate, writeEssayPage } from "@/services/pageWriter";
import type { Essay } from "@/types/essay";

const TEMPLATE = `<!doctype html>
<html lang="te" data-lang="te"><head><!--app-head--></head>
<body><div id="root"><!--app-html--></div><!--app-data--></body></html>`;

const files = new Map(filesToWrite(TEMPLATE));

describe("the written site", () => {
  it("has a page for every address, the essay list, the sitemap, and the composer's template", () => {
    expect([...files.keys()]).toEqual([
      "/index.html",
      "/start-here/index.html",
      "/subjects/index.html",
      "/shows/index.html",
      "/blog/index.html",
      "/our-word/index.html",
      "/events/index.html",
      "/blog/compose.html",
      "/blog-admin/index.html",
      "/404.html",
      ...ESSAYS.map(({ slug }) => `/blog/${slug}.html`),
      "/assets/page-template.html",
      "/blog/posts.js",
      "/sitemap.xml",
    ]);
  });

  it("fills every slot of every page", () => {
    for (const [path, html] of files) {
      if (!path.endsWith(".html") || path.endsWith("page-template.html")) continue;
      expect(html, path).not.toMatch(/<!--app-/);
      expect(html, path).toMatch(/<title>[^<]+<\/title>/);
      expect(html, path).toContain("<h1");
    }
  });

  it("carries both languages, except in the team's tools", () => {
    expect(files.get("/index.html")).toContain("The truth about money, in Telugu.");
    expect(files.get("/index.html")).toContain("డబ్బు గురించి నిజం, మన తెలుగులో.");
    expect(files.get("/blog/compose.html")).toContain('<html lang="en" data-lang="en">');
    expect(files.get("/blog-admin/index.html")).toContain('<html lang="en" data-lang="en">');
  });

  it("lists every page for visitors in the sitemap, and no other", () => {
    const listed = [...(files.get("/sitemap.xml") ?? "").matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)].map(
      ([, path]) => path,
    );
    expect(listed).toEqual([
      "/",
      "/start-here/",
      "/subjects/",
      "/shows/",
      "/blog/",
      "/our-word/",
      "/events/",
      ...ESSAYS.map(({ slug }) => `/blog/${slug}.html`),
    ]);
  });

  it("keeps the team's tools and unknown addresses out of search engines", () => {
    expect(files.get("/blog-admin/index.html")).toContain('content="noindex,nofollow"');
    expect(files.get("/blog/compose.html")).toContain('content="noindex,nofollow"');
    expect(files.get("/404.html")).toContain('content="noindex,nofollow"');
    expect(files.get("/index.html")).not.toContain("noindex");
  });
});

describe("an essay page", () => {
  const essay: Essay = {
    slug: "test",
    date: "2026-12-30",
    title: { te: 'A "quoted" <title>', en: "" },
    summary: { te: "Costs $& and $1", en: "" },
    author: { te: "TWC", en: "TWC" },
    minutes: 1,
    body: { te: "Pay $& now </script><script>alert(1)</script>", en: "" },
  };
  const html = writeEssayPage(TEMPLATE, essay, "https://example.com");

  it("escapes what was typed", () => {
    expect(html).toContain('content="A &quot;quoted&quot; &lt;title&gt;"');
    expect(html).toContain('content="Costs $&amp; and $1"');
    expect(html).not.toContain("<script>alert");
  });

  it("carries the essay's data, exactly", () => {
    const data = /id="essay-data">([\s\S]*?)<\/script>/.exec(html)?.[1];
    expect(JSON.parse(data ?? "")).toEqual(essay);
  });

  it("uses the address from the settings, and says that a translation is on its way", () => {
    expect(html).toContain('content="https://example.com/blog/test.html"');
    expect(html).toContain("The English translation of this essay is on its way.");
  });

  it("is not made from a page that is not the template", () => {
    expect(isPageTemplate(TEMPLATE)).toBe(true);
    expect(isPageTemplate("<html></html>")).toBe(false);
  });
});
