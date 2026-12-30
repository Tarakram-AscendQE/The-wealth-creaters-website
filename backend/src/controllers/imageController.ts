import type { RequestHandler } from "express";
import type { Database } from "../config/database.ts";
import { findImage, IMAGE_NAME } from "../services/imageStore.ts";

/** GET /uploads/blogs/:name */
export function sendImage(database: Database): RequestHandler {
  return async (request, response) => {
    const name = String(request.params.name);
    const db = database.current();
    if (database.configured && !db) {
      response.status(503).set({ "Cache-Control": "no-store", "Retry-After": "30" }).end();
      return;
    }
    const image = db && IMAGE_NAME.test(name) ? await findImage(db, name) : null;
    if (!image) {
      response.status(404).set("Cache-Control", "no-store").end();
      return;
    }
    response.set("Cache-Control", "public, max-age=31536000, immutable").type(image.contentType).send(image.data);
  };
}
