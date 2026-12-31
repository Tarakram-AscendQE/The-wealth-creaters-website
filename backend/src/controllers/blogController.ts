/** Essays over the API: anyone can read them, only the studio can change them. */
import type { Request, RequestHandler } from "express";
import type { Db } from "../config/database.ts";
import { currentAccount } from "../middleware/authMiddleware.ts";
import { ApiError } from "../middleware/errorHandler.ts";
import type { Blog } from "../models/Blog.ts";
import { readBlogFields } from "../services/blogInput.ts";
import * as blogs from "../services/blogService.ts";
import { deleteUnusedImages, imageNamesIn } from "../services/imageStore.ts";
import { sendJson } from "./respond.ts";

const NOT_FOUND = "This essay does not exist. It may have been deleted.";

const text = (value: unknown) => (typeof value === "string" ? value : "");

async function requestedBlog(db: Db, request: Request): Promise<Blog> {
  const id = Number(request.params.id);
  const blog = Number.isSafeInteger(id) && id > 0 ? await blogs.findBlogById(db, id) : null;
  if (!blog) throw new ApiError(404, NOT_FOUND);
  return blog;
}

/** Deletes pictures the essay no longer uses. The essay itself is already saved, so a failure is only logged. */
async function tidyImages(db: Db, names: readonly string[]): Promise<number> {
  try {
    return await deleteUnusedImages(db, names);
  } catch (error) {
    console.error("Unused pictures could not be deleted:", error);
    return 0;
  }
}

/** The handlers. `onChange` runs after an essay was added, changed or deleted. */
export function createBlogController(getDb: () => Db, onChange: () => void) {
  return {
    /** GET /api/blogs?search=&topic= */
    list: async (request, response) => {
      const { search, topic } = request.query;
      const items = await blogs.listBlogs(getDb(), { search: text(search), topic: text(topic) });
      sendJson(response, 200, `${items.length} essays.`, items);
    },

    /** GET /api/blogs/:id, by number or by page name */
    get: async (request, response) => {
      const db = getDb();
      const id = text(request.params.id);
      const blog =
        (/^\d+$/.test(id) ? await blogs.findBlogById(db, Number(id)) : null) ?? (await blogs.findBlogBySlug(db, id));
      if (!blog) throw new ApiError(404, NOT_FOUND);
      sendJson(response, 200, "Essay found.", blog);
    },

    /** POST /api/blogs */
    create: async (request, response) => {
      const blog = await blogs.createBlog(getDb(), readBlogFields(request.body), currentAccount(response).id);
      onChange();
      sendJson(response, 201, "Essay published.", blog);
    },

    /** PUT /api/blogs/:id. Fields that are not sent stay as they are. */
    update: async (request, response) => {
      const db = getDb();
      const before = await requestedBlog(db, request);
      const blog = await blogs.updateBlog(db, before.blog_id, readBlogFields(request.body, before));
      onChange();
      const stillUsed = new Set(imageNamesIn(blog));
      await tidyImages(
        db,
        imageNamesIn(before).filter((name) => !stillUsed.has(name)),
      );
      sendJson(response, 200, "Essay saved.", blog);
    },

    /** DELETE /api/blogs/:id, with the pictures that only this essay uses */
    remove: async (request, response) => {
      const db = getDb();
      const blog = await requestedBlog(db, request);
      await blogs.deleteBlog(db, blog.blog_id);
      onChange();
      const deletedImages = await tidyImages(db, imageNamesIn(blog));
      sendJson(response, 200, "Essay deleted.", { blog_id: blog.blog_id, deleted_images: deletedImages });
    },
  } satisfies Record<string, RequestHandler>;
}
