/** The built website (frontend/dist): its pages, and the code that writes a page for an essay. */
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import type { Blog, BlogSummary, BuiltInEssay } from "../models/Blog.ts";

/** What the frontend's server build gives (frontend/src/entry-server.tsx). */
export interface SiteRenderer {
  /** The essays kept in the repository, newest first. */
  builtInEssays(): readonly BuiltInEssay[];
  /** The finished page of an essay. */
  renderBlogPage(template: string, blog: Blog): string;
  /** blog/posts.js, the list that every page loads. */
  renderBlogList(blogs: readonly BlogSummary[]): string;
  renderSitemap(slugs: readonly string[]): string;
}

export interface SiteFiles {
  /** The folder with the finished website. */
  readonly folder: string;
  readonly renderer: SiteRenderer;
  /** An essay page without its essay. */
  readonly essayTemplate: string;
  /** Pages that load the list of essays, by address. */
  readonly pages: ReadonlyMap<string, string>;
  /** Addresses of pages in the folder that an earlier version left there. */
  readonly outdated: ReadonlySet<string>;
}

const LIST_ADDRESS = /(src="\/blog\/posts\.js)(?:\?v=\w+)?"/;

/** Loads the list of essays at an address that changes with it, because the host tells browsers to keep .js files. */
export function withListVersion(html: string, version: string): string {
  return html.replace(LIST_ADDRESS, `$1?v=${version}"`);
}

/** `built` has the pages of this version. The host unpacks each version over the one before, so there can be others. */
async function readPages(folder: string, built: ReadonlySet<string>): Promise<Pick<SiteFiles, "pages" | "outdated">> {
  const pages = new Map<string, string>();
  const outdated = new Set<string>();
  const names = (await readdir(folder, { recursive: true })).filter((name) => name.endsWith(".html"));
  for (const name of names) {
    const file = `/${name.split(sep).join("/")}`;
    const address = file.replace(/\/index\.html$/, "/");
    if (!built.has(file)) {
      for (const each of [file, address, address.replace(/\/$/, "")]) outdated.add(each);
      continue;
    }
    const html = await readFile(join(folder, name), "utf8");
    if (LIST_ADDRESS.test(html)) pages.set(file, html).set(address, html);
  }
  return { pages, outdated };
}

/** Null when the website has not been built. */
export async function readSiteFiles(distFolder: string): Promise<SiteFiles | null> {
  const folder = join(distFolder, "site");
  const entry = join(distFolder, "server", "entry-server.js");
  const template = join(distFolder, "server", "essay-template.html");
  const pageNames = join(distFolder, "server", "pages.json");
  if (![join(folder, "index.html"), entry, template, pageNames].every((file) => existsSync(file))) return null;
  const built = new Set(JSON.parse(await readFile(pageNames, "utf8")) as string[]);
  return {
    folder,
    renderer: (await import(pathToFileURL(entry).href)) as SiteRenderer,
    essayTemplate: await readFile(template, "utf8"),
    ...(await readPages(folder, built)),
  };
}
