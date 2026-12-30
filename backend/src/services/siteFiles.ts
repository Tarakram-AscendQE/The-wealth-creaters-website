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
}

const LIST_ADDRESS = /(src="\/blog\/posts\.js)(?:\?v=\w+)?"/;

/** Loads the list of essays at an address that changes with it, because the host tells browsers to keep .js files. */
export function withListVersion(html: string, version: string): string {
  return html.replace(LIST_ADDRESS, `$1?v=${version}"`);
}

async function readPages(folder: string): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  const names = (await readdir(folder, { recursive: true })).filter((name) => name.endsWith(".html"));
  for (const name of names) {
    const html = await readFile(join(folder, name), "utf8");
    if (!LIST_ADDRESS.test(html)) continue;
    const address = `/${name.split(sep).join("/")}`;
    pages.set(address, html);
    if (address.endsWith("/index.html")) pages.set(address.slice(0, -"index.html".length), html);
  }
  return pages;
}

/** Null when the website has not been built. */
export async function readSiteFiles(distFolder: string): Promise<SiteFiles | null> {
  const folder = join(distFolder, "site");
  const entry = join(distFolder, "server", "entry-server.js");
  const template = join(distFolder, "server", "essay-template.html");
  if (![join(folder, "index.html"), entry, template].every((file) => existsSync(file))) return null;
  return {
    folder,
    renderer: (await import(pathToFileURL(entry).href)) as SiteRenderer,
    essayTemplate: await readFile(template, "utf8"),
    pages: await readPages(folder),
  };
}
