/** The published essays as the website's pages need them, read from the database and kept for a short while. */
import { createHash } from "node:crypto";
import type { Database } from "../config/database.ts";
import type { BlogSummary } from "../models/Blog.ts";
import { listBlogs } from "./blogService.ts";

export interface PublishedList {
  readonly blogs: readonly BlogSummary[];
  /** The content of blog/posts.js. */
  readonly file: string;
  /** Changes whenever the file does. */
  readonly version: string;
}

export interface EssayList {
  /** Null while there is no database; the website then shows the essays it was built with. */
  readonly current: () => Promise<PublishedList | null>;
  /** Call after an essay was added, changed or deleted. */
  readonly changed: () => void;
}

/** How long another server of the same site may take to notice a change. */
const KEEP_MS = 15_000;

export function createEssayList(database: Database, render: (blogs: readonly BlogSummary[]) => string): EssayList {
  let kept: PublishedList | null = null;
  let keptUntil = 0;
  let loading: Promise<PublishedList | null> | null = null;
  /** Counts the changes, so that a list read before a change is not kept after it. */
  let changes = 0;

  const load = async (): Promise<PublishedList | null> => {
    const db = database.current();
    if (!db) {
      loading = null;
      return kept;
    }
    const changesBefore = changes;
    let list = kept;
    try {
      const blogs = await listBlogs(db);
      const file = render(blogs);
      list = { blogs, file, version: createHash("sha256").update(file).digest("hex").slice(0, 10) };
    } catch (error) {
      // The last known list is better than none.
      console.error("The list of essays could not be read:", error);
    }
    if (changes === changesBefore) {
      kept = list;
      keptUntil = Date.now() + KEEP_MS;
      loading = null;
    }
    return list;
  };

  return {
    current: () => (Date.now() < keptUntil ? Promise.resolve(kept) : (loading ??= load())),
    changed() {
      changes++;
      keptUntil = 0;
      loading = null;
    },
  };
}
