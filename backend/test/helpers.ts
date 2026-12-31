import { once } from "node:events";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createApp } from "../src/app.ts";
import type { Database, Db } from "../src/config/database.ts";
import { readConfig, type Config } from "../src/config/index.ts";
import type { BuiltInEssay } from "../src/models/Blog.ts";
import { readSiteFiles } from "../src/services/siteFiles.ts";
import type { Translate } from "../src/services/translator.ts";

const LIST = '<script src="/blog/posts.js?v=built"></script>';

/** A small built website, in the form of frontend/dist. */
export const FILES = {
  "site/index.html": `<h1>Home</h1>${LIST}`,
  "site/404.html": `<h1>Not found</h1>${LIST}`,
  "site/blog/index.html": `<h1>Essays</h1>${LIST}`,
  "site/blog/an-essay.html": `<h1>An essay</h1>${LIST}`,
  "site/blog/by-hand.html": '<h1>From the composer</h1><script src="/blog/posts.js" defer></script>',
  "site/blog/posts.js": "window.TWC_POSTS = ['built'];",
  "site/sitemap.xml": "<urlset>built</urlset>",
  "site/assets/config.js": "window.TWC = {};",
  "site/assets/app.js": "console.log('app');\n".repeat(200),
  "site/assets/pageWriter-DuXHs4c2.js": "export {};",
  //"site/assets/hero-elephant.jpg": "picture",
  "site/assets/hero-elephant.webp": "picture",
  "site/.hidden": "hidden",
  // Left behind by an earlier version, and so not in pages.json.
  "site/old-page/index.html": `<h1>Old page</h1>${LIST}`,
  "site/blog/old-essay.html": "<h1>Old essay</h1>",
  "outside.txt": "outside the site",
  "server/essay-template.html": `<h1>{title}</h1>${LIST}`,
  "server/pages.json": JSON.stringify(
    ["index", "404", "blog/index", "blog/an-essay", "blog/by-hand"].map((page) => `/${page}.html`),
  ),
  // Node's own module rules apply, as they do to the real build.
  "package.json": '{ "type": "module" }',
  "server/entry-server.js": `
    export const builtInEssays = () => ${JSON.stringify([
      {
        slug: "an-essay",
        title: "ఒక వ్యాసం",
        title_en: "An essay",
        excerpt: "",
        excerpt_en: "",
        content: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "వచనం" }] }] },
        content_en: null,
        author_name: "TWC",
        author_name_en: "TWC",
        topic: "careers",
        cover_image_url: null,
        published_on: "2026-01-01",
        written_in: "te",
        is_sample: true,
      } satisfies BuiltInEssay,
    ])};
    export const renderBlogPage = (template, blog) => template.replace("{title}", blog.title_en);
    export const renderBlogList = (blogs) => "window.TWC_POSTS = " + JSON.stringify(blogs.map((blog) => blog.slug));
    export const renderSitemap = (slugs) => "<urlset>" + slugs.join() + "</urlset>";`,
} as const;

export interface TestServer {
  readonly origin: string;
  readonly get: (path: string, init?: RequestInit) => Promise<Response>;
  readonly close: () => Promise<void>;
}

export const testConfig: Config = readConfig({ JWT_SECRET: "a secret for tests" });

/** The database as it is before it answers, or when there is none. */
export function databaseWith(db: Db | null, configured = db !== null): Database {
  return { configured, current: () => db, firstAttempt: Promise.resolve(), close: () => Promise.resolve() };
}

/** Stands in for Google Translate: marks each text, and leaves the tags in it alone. */
export const pretendTranslate: Translate = (texts, to) =>
  Promise.resolve(texts.map((text) => `${to === "te" ? "తె" : "en"}:${text}`));

/** Runs the app on the small website. */
export async function startServer(database: Database, config: Config = testConfig): Promise<TestServer> {
  const folder = await mkdtemp(join(tmpdir(), "website-"));
  for (const [name, content] of Object.entries(FILES)) {
    await mkdir(dirname(join(folder, name)), { recursive: true });
    await writeFile(join(folder, name), content);
  }
  const site = await readSiteFiles(folder);
  if (!site) throw new Error("The test website is incomplete.");
  const server = createApp(config, database, site, pretendTranslate).listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return {
    origin,
    get: (path, init) => fetch(origin + path, { redirect: "manual", ...init }),
    close: async () => {
      server.close();
      await rm(folder, { recursive: true, force: true });
    },
  };
}
