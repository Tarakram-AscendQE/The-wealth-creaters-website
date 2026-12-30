/** Server entry: used by the build (scripts/prerender.ts), the backend (its SiteRenderer), and the development server. */
import { essayPath, essaySlugOf } from "./constants/routes";
import { DEFAULT_SITE_URL } from "./constants/site";
import { ESSAYS } from "./content/essays";
import { PUBLIC_PAGES } from "./routes/pageMeta";
import { blogOfEssay, essayOfBlog, summaryOfBlog } from "./services/blogEssays";
import { essayDataScript, postsFile } from "./services/essayFiles";
import { STATIC_PAGES, TEMPLATE_PATH, writeEssayPage, writeStaticPage } from "./services/pageWriter";
import type { Blog, BlogSummary, BuiltInEssay } from "./types/blog";
import type { Essay } from "./types/essay";

export { essayDataScript as renderEssayData };

/** The essays kept in the repository, as the backend keeps essays. */
export function builtInEssays(): readonly BuiltInEssay[] {
  return ESSAYS.map(blogOfEssay);
}

/** The data of an essay from the API, for its page on the development server. */
export function renderBlogData(blog: Blog): string {
  return essayDataScript(essayOfBlog(blog));
}

export function renderBlogPage(template: string, blog: Blog): string {
  return writeEssayPage(template, essayOfBlog(blog), DEFAULT_SITE_URL);
}

/** blog/posts.js for the essays in the database. */
export function renderBlogList(blogs: readonly BlogSummary[]): string {
  return postsFile(blogs.map(summaryOfBlog));
}

export function findEssay(pathname: string): Essay | undefined {
  const slug = essaySlugOf(pathname);
  return ESSAYS.find((essay) => essay.slug === slug);
}

export function renderPostsFile(): string {
  return postsFile(ESSAYS);
}

export function renderSitemap(essaySlugs: readonly string[]): string {
  const pages = [...PUBLIC_PAGES.map((page) => page.path), ...essaySlugs.map(essayPath)];
  const urls = pages.map((path) => `  <url><loc>${DEFAULT_SITE_URL}${path}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}

/** Every file the build adds to the bundled site, as [address, content]. */
export function filesToWrite(template: string): [path: string, content: string][] {
  return [
    ...STATIC_PAGES.map((meta): [string, string] => [
      meta.path.replace(/\/$/, "/index.html"),
      writeStaticPage(template, meta, DEFAULT_SITE_URL),
    ]),
    ...ESSAYS.map((essay): [string, string] => [
      essayPath(essay.slug),
      writeEssayPage(template, essay, DEFAULT_SITE_URL),
    ]),
    [TEMPLATE_PATH, template],
    ["/blog/posts.js", renderPostsFile()],
    ["/sitemap.xml", renderSitemap(ESSAYS.map(({ slug }) => slug))],
  ];
}
