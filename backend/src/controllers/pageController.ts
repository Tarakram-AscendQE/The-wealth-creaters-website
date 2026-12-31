/**
 * The website's pages that depend on the essays in the database. While there is no database, each of these passes the
 * request on, and the visitor gets the files the website was built with.
 */
import type { RequestHandler, Response } from "express";
import type { Database } from "../config/database.ts";
import type { Blog } from "../models/Blog.ts";
import { findBlogBySlug } from "../services/blogService.ts";
import type { EssayList } from "../services/essayList.ts";
import { withListVersion, type SiteFiles } from "../services/siteFiles.ts";

const UNAVAILABLE = `ఈ పేజీ ప్రస్తుతం అందుబాటులో లేదు. కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.
This page is not available right now. Please try again in a minute.
`;

function sendPage(response: Response, html: string, status = 200): void {
  response.status(status).set("Cache-Control", "no-cache").type("html").send(html);
}

export function createPageController(site: SiteFiles, database: Database, list: EssayList) {
  const { renderer, pages, essayTemplate } = site;
  const builtIn = new Set(renderer.builtInEssays().map(({ slug }) => slug));

  /** A page that loads the list of essays as it is now. */
  const current = async (html: string): Promise<string> => {
    const published = await list.current();
    return published ? withListVersion(html, published.version) : html;
  };

  /** The essay; null when there is none; undefined when the database cannot say. */
  const findEssay = async (slug: string): Promise<Blog | null | undefined> => {
    const db = database.current();
    if (!db) return undefined;
    try {
      return await findBlogBySlug(db, slug);
    } catch (error) {
      console.error(`The essay ${slug} could not be read:`, error);
      return undefined;
    }
  };

  const notFound: RequestHandler = async (_request, response) => {
    sendPage(response, await current(pages.get("/404.html") ?? "Not found"), 404);
  };

  return {
    notFound,

    /** GET /blog/:slug.html */
    essay: async (request, response, next) => {
      const slug = String(request.params.slug);
      const essay = await findEssay(slug);
      if (essay) {
        sendPage(response, renderer.renderBlogPage(await current(essayTemplate), essay));
      } else if (essay === null && builtIn.has(slug)) {
        // The website was built with this essay, but it has since been deleted in the studio.
        await notFound(request, response, next);
      } else if (essay === undefined && database.configured && !pages.has(request.path)) {
        response.status(503).set({ "Cache-Control": "no-store", "Retry-After": "30" }).type("text").send(UNAVAILABLE);
      } else {
        next();
      }
    },

    /** GET /blog/posts.js, the list that every page loads */
    list: async (request, response, next) => {
      let published = await list.current();
      if (published && request.query.v !== published.version) {
        // The page was made with another list. The host may keep this answer for weeks, so it has to be the latest.
        list.changed();
        published = await list.current();
      }
      if (published) response.set("Cache-Control", "no-cache").type("text/javascript").send(published.file);
      else next();
    },

    /** GET /sitemap.xml */
    sitemap: async (_request, response, next) => {
      const published = await list.current();
      if (!published) {
        next();
        return;
      }
      const sitemap = renderer.renderSitemap(published.blogs.map(({ slug }) => slug));
      response.set("Cache-Control", "no-cache").type("application/xml").send(sitemap);
    },

    /** Every other page */
    page: async (request, response, next) => {
      const html = pages.get(request.path);
      if (html && (await list.current())) sendPage(response, await current(html));
      else next();
    },
  } satisfies Record<string, RequestHandler>;
}
