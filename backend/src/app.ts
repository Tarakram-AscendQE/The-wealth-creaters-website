/**
 * The web server: the API and the pictures of essays, the pages that depend on the essays in the database, and the
 * built website, with a 404 page for unknown addresses, compression, and caching that never shows an old version.
 *
 * This file only builds the app; server.js starts it.
 */
import { posix } from "node:path";
import compression from "compression";
import express, { type ErrorRequestHandler, type Express } from "express";
import type { Config } from "./config/index.ts";
import { isUnreachable, type Database } from "./config/database.ts";
import { sendImage } from "./controllers/imageController.ts";
import { createPageController } from "./controllers/pageController.ts";
import { createApi } from "./routes/api.ts";
import { createEssayList } from "./services/essayList.ts";
import { UPLOADS_PATH } from "./services/imageStore.ts";
import type { SiteFiles } from "./services/siteFiles.ts";
import { translateWithGoogle, type Translate } from "./services/translator.ts";

/** Files whose name changes with their content, such as assets/app-DuXHs4c2.js. */
const FINGERPRINTED = /-[\w-]{8}\.(js|css)$/;

export function createApp(
  config: Config,
  database: Database,
  site: SiteFiles,
  translate: Translate = translateWithGoogle,
): Express {
  const list = createEssayList(database, (blogs) => site.renderer.renderBlogList(blogs));
  const pages = createPageController(site, database, list);

  const app = express();
  app.disable("x-powered-by");
  // The host's proxy is in front of the server and says who is asking.
  app.set("trust proxy", 1);
  app.use(compression());
  app.use((_request, response, next) => {
    response.set("X-Content-Type-Options", "nosniff");
    next();
  });

  app.use("/api", createApi(config, database, translate, list.changed));
  app.get(`${UPLOADS_PATH}/:name`, sendImage(database));

  // Only ever served for unknown addresses, never as a page of its own.
  app.get("/404.html", pages.notFound);
  app.get("/blog/posts.js", pages.list);
  app.get("/blog/:slug.html", pages.essay);
  app.get("/sitemap.xml", pages.sitemap);
  app.get("/{*path}", pages.page);
  app.use((request, response, next) => {
    // The address as express.static is about to read it.
    const outdated = site.outdated.has(posix.normalize(decodeURIComponent(request.path)));
    if (outdated) void pages.notFound(request, response, next);
    else next();
  });

  app.use(
    express.static(site.folder, {
      setHeaders(response, file) {
        // Every other file keeps its name when it changes, so browsers ask each time whether theirs is current.
        const caching = FINGERPRINTED.test(file) ? "public, max-age=31536000, immutable" : "no-cache";
        response.setHeader("Cache-Control", caching);
      },
    }),
  );
  app.use(pages.notFound);

  const onError: ErrorRequestHandler = (error: unknown, request, response, next) => {
    // An address that cannot be read, such as a Telugu link that was cut off in a message.
    if (error instanceof URIError && !response.headersSent) {
      void pages.notFound(request, response, next);
      return;
    }
    console.error("Request failed:", error);
    if (response.headersSent) next(error);
    else if (isUnreachable(error)) response.status(503).set({ "Cache-Control": "no-store", "Retry-After": "30" }).end();
    else response.status(500).type("text").send("Something went wrong. Please try again.");
  };
  app.use(onError);
  return app;
}
