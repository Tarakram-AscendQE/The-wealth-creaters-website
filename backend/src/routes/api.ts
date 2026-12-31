/** The API, at /api: studio sign-in, essays, their translation, and uploading their pictures. */
import express, { Router } from "express";
import type { Config } from "../config/index.ts";
import type { Database, Db } from "../config/database.ts";
import { login, logout, me } from "../controllers/authController.ts";
import { createBlogController } from "../controllers/blogController.ts";
import { createTranslateController } from "../controllers/translateController.ts";
import { receiveImage, uploadImage } from "../controllers/uploadController.ts";
import { requireAuth } from "../middleware/authMiddleware.ts";
import { ApiError, apiErrorHandler, UNAVAILABLE } from "../middleware/errorHandler.ts";
import type { Translate } from "../services/translator.ts";

export function createApi(config: Config, database: Database, translate: Translate, onChange: () => void): Router {
  const getDb = (): Db => {
    const db = database.current();
    if (!db) throw new ApiError(503, UNAVAILABLE);
    return db;
  };
  const signedIn = requireAuth(database, config.sessionSecret);
  // Read only after the session has been checked, so that strangers cannot send large texts.
  const essayBody = express.json({ limit: "4mb" });
  const blogs = createBlogController(getDb, onChange);

  const api = Router();
  api.post("/auth/login", express.json({ limit: "4kb" }), login(getDb, config.sessionSecret));
  api.post("/auth/logout", logout);
  api.get("/auth/me", signedIn, me);

  api.get("/blogs", blogs.list);
  api.get("/blogs/:id", blogs.get);
  api.post("/blogs", signedIn, essayBody, blogs.create);
  api.put("/blogs/:id", signedIn, essayBody, blogs.update);
  api.delete("/blogs/:id", signedIn, blogs.remove);

  api.post("/translate", signedIn, essayBody, createTranslateController(translate));
  api.post("/upload", signedIn, receiveImage, uploadImage(getDb, config.storage));

  api.use(() => {
    throw new ApiError(404, "There is nothing at this address.");
  });
  api.use(apiErrorHandler);
  return api;
}
