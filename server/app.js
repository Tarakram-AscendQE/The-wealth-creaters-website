/**
 * The web server for Node.js hosting: serves the built site in dist/site, with a 404 page for unknown
 * addresses, compression, and caching that never shows a visitor an old version.
 *
 * This file only builds the app; server.js starts it.
 */
import compression from "compression";
import express from "express";

/** Script files whose name changes with their content, such as assets/pageWriter-DuXHs4c2.js. */
const FINGERPRINTED = /-[\w-]{8}\.js$/;

/**
 * @param {string} siteDir The built site, normally dist/site.
 * @returns {import("express").Express}
 */
export function createApp(siteDir) {
  /** @type {(request: import("express").Request, response: import("express").Response) => void} */
  const notFound = (_request, response) => {
    response.status(404).set("Cache-Control", "no-cache").sendFile("404.html", { root: siteDir });
  };

  const app = express();
  app.disable("x-powered-by");
  app.use(compression());
  app.use((_request, response, next) => {
    response.set("X-Content-Type-Options", "nosniff");
    next();
  });

  // Only ever served for unknown addresses, never as a page of its own.
  app.get("/404.html", notFound);

  app.use(
    express.static(siteDir, {
      setHeaders(response, file) {
        // Every other file keeps its name when it changes, so browsers ask each time whether theirs is current.
        const caching = FINGERPRINTED.test(file) ? "public, max-age=31536000, immutable" : "no-cache";
        response.setHeader("Cache-Control", caching);
      },
    }),
  );
  app.use(notFound);

  app.use(
    /** @type {(...args: Parameters<import("express").ErrorRequestHandler>) => void} */
    (error, _request, response, next) => {
      console.error("Request failed:", error);
      if (response.headersSent) next(error);
      else response.status(500).type("text/plain").send("Something went wrong. Please try again.");
    },
  );

  return app;
}
