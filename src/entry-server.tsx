/** Server entry, used only at build time (scripts/prerender.ts) and by the development server. */
import { essayPath, essaySlugOf } from "./constants/routes";
import { DEFAULT_SITE_URL } from "./constants/site";
import { ESSAYS } from "./content/essays";
import { PUBLIC_PAGES } from "./routes/pageMeta";
import { essayDataScript, postsFile } from "./services/essayFiles";
import { STATIC_PAGES, TEMPLATE_PATH, writeEssayPage, writeStaticPage } from "./services/pageWriter";
import type { Essay } from "./types/essay";

export { essayDataScript as renderEssayData };

export function findEssay(pathname: string): Essay | undefined {
  const slug = essaySlugOf(pathname);
  return ESSAYS.find((essay) => essay.slug === slug);
}

export function renderPostsFile(): string {
  return postsFile(ESSAYS);
}

function renderSitemap(): string {
  const pages = [...PUBLIC_PAGES.map((page) => page.path), ...ESSAYS.map((essay) => essayPath(essay.slug))];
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
    ["/sitemap.xml", renderSitemap()],
  ];
}
