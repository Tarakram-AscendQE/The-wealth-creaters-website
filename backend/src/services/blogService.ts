/** Essays in MySQL (table `blogs`). Values always travel as parameters, never inside the SQL text. */
import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { Db } from "../config/database.ts";
import type { Blog, BlogFields, BlogSummary, BuiltInEssay, RichNode } from "../models/Blog.ts";
import { cleanDocument, documentText, readingMinutes } from "./document.ts";

interface SummaryRow extends RowDataPacket {
  blog_id: number;
  slug: string;
  title: string;
  title_en: string;
  excerpt: string;
  excerpt_en: string;
  author_name: string;
  author_name_en: string;
  topic: string;
  cover_image_url: string | null;
  minutes: number;
  is_sample: number;
  written_in: string;
  has_english: number;
  published_on: string;
  created_at: Date;
  updated_at: Date;
}

interface BlogRow extends SummaryRow {
  content: string;
  content_en: string | null;
}

export interface BlogFilters {
  readonly search?: string;
  readonly topic?: string;
}

const SUMMARY_COLUMNS = `blog_id, slug, title, title_en, excerpt, excerpt_en, author_name, author_name_en, topic,
  cover_image_url, minutes, is_sample, written_in, content_en IS NOT NULL AS has_english,
  DATE_FORMAT(published_on, '%Y-%m-%d') AS published_on, created_at, updated_at`;
const ALL_COLUMNS = `${SUMMARY_COLUMNS}, content, content_en`;

/** Newest first; of essays with the same date, the one added last. */
const NEWEST_FIRST = "ORDER BY blogs.published_on DESC, blog_id DESC";

/** Page names in /blog/ that belong to other pages. */
const RESERVED_SLUGS: ReadonlySet<string> = new Set(["index", "compose"]);

function toSummary(row: SummaryRow): BlogSummary {
  return {
    blog_id: row.blog_id,
    slug: row.slug,
    title: row.title,
    title_en: row.title_en,
    excerpt: row.excerpt,
    excerpt_en: row.excerpt_en,
    author_name: row.author_name,
    author_name_en: row.author_name_en,
    topic: row.topic,
    cover_image_url: row.cover_image_url,
    published_on: row.published_on,
    has_english: Boolean(row.has_english),
    minutes: row.minutes,
    is_sample: Boolean(row.is_sample),
    written_in: row.written_in === "en" ? "en" : "te",
    created_at: row.created_at.toISOString(),
    updated_at: row.updated_at.toISOString(),
  };
}

function parseDocument(json: string): RichNode {
  try {
    return cleanDocument(JSON.parse(json));
  } catch {
    return cleanDocument(null);
  }
}

function toBlog(row: BlogRow): Blog {
  return {
    ...toSummary(row),
    content: parseDocument(row.content),
    content_en: row.content_en === null ? null : parseDocument(row.content_en),
  };
}

/** `%` and `_` typed in a search are ordinary characters. */
export function likePattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, (character) => `\\${character}`)}%`;
}

export async function listBlogs(db: Db, { search = "", topic = "" }: BlogFilters = {}): Promise<BlogSummary[]> {
  const conditions: string[] = [];
  const values: string[] = [];
  if (search.trim()) {
    const columns = ["title", "title_en", "slug", "excerpt", "excerpt_en"];
    conditions.push(`(${columns.map((column) => `${column} LIKE ?`).join(" OR ")})`);
    values.push(...columns.map(() => likePattern(search.trim())));
  }
  if (topic) {
    conditions.push("topic = ?");
    values.push(topic);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const [rows] = await db.execute<SummaryRow[]>(
    `SELECT ${SUMMARY_COLUMNS} FROM blogs ${where} ${NEWEST_FIRST}`,
    values,
  );
  return rows.map(toSummary);
}

async function findWhere(db: Db, condition: "blog_id = ?" | "slug = ?", value: string | number): Promise<Blog | null> {
  const [rows] = await db.execute<BlogRow[]>(`SELECT ${ALL_COLUMNS} FROM blogs WHERE ${condition} LIMIT 1`, [value]);
  return rows[0] ? toBlog(rows[0]) : null;
}

export function findBlogById(db: Db, id: number): Promise<Blog | null> {
  return findWhere(db, "blog_id = ?", id);
}

export function findBlogBySlug(db: Db, slug: string): Promise<Blog | null> {
  return findWhere(db, "slug = ?", slug);
}

/** The page name asked for, or with -2, -3… when another page has it. */
async function freeSlug(db: Db, wanted: string, exceptId = 0): Promise<string> {
  const [rows] = await db.execute<(RowDataPacket & { slug: string })[]>(
    "SELECT slug FROM blogs WHERE (slug = ? OR slug LIKE ?) AND blog_id <> ?",
    [wanted, `${wanted}-%`, exceptId],
  );
  const taken = new Set([...RESERVED_SLUGS, ...rows.map(({ slug }) => slug)]);
  let slug = wanted;
  for (let number = 2; taken.has(slug); number++) slug = `${wanted}-${number}`;
  return slug;
}

/** The columns an author fills in, and their values in the same order. */
function columnsOf(fields: BlogFields, slug: string): Record<string, string | number | null> {
  return {
    slug,
    title: fields.title,
    title_en: fields.title_en,
    excerpt: fields.excerpt,
    excerpt_en: fields.excerpt_en,
    content: JSON.stringify(fields.content),
    content_en: fields.content_en && JSON.stringify(fields.content_en),
    author_name: fields.author_name,
    author_name_en: fields.author_name_en,
    topic: fields.topic,
    cover_image_url: fields.cover_image_url,
    minutes: readingMinutes(documentText(fields.content)),
    published_on: fields.published_on,
    written_in: fields.written_in,
  };
}

async function insert(db: Db, columns: Record<string, string | number | null>): Promise<number> {
  const names = Object.keys(columns);
  const [result] = await db.execute<ResultSetHeader>(
    `INSERT INTO blogs (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})`,
    Object.values(columns),
  );
  return result.insertId;
}

async function savedBlog(db: Db, id: number): Promise<Blog> {
  const blog = await findBlogById(db, id);
  if (!blog) throw new Error(`Essay ${id} was saved but could not be read back.`);
  return blog;
}

export async function createBlog(db: Db, fields: BlogFields, authorId: number): Promise<Blog> {
  const slug = await freeSlug(db, fields.slug);
  return savedBlog(db, await insert(db, { ...columnsOf(fields, slug), author_id: authorId }));
}

/** Saves a changed essay. A sample that someone has gone through and saved is no longer a sample. */
export async function updateBlog(db: Db, id: number, fields: BlogFields): Promise<Blog> {
  const columns = { ...columnsOf(fields, await freeSlug(db, fields.slug, id)), is_sample: 0 };
  await db.execute(
    `UPDATE blogs SET ${Object.keys(columns)
      .map((name) => `${name} = ?`)
      .join(", ")} WHERE blog_id = ?`,
    [...Object.values(columns), id],
  );
  return savedBlog(db, id);
}

export async function deleteBlog(db: Db, id: number): Promise<void> {
  await db.execute("DELETE FROM blogs WHERE blog_id = ?", [id]);
}

/**
 * Copies the essays kept in the repository into the database, each one once: an essay that was then changed or
 * deleted in the studio stays that way.
 */
export async function importEssays(db: Pool, newestFirst: readonly BuiltInEssay[]): Promise<number> {
  const [rows] = await db.query<(RowDataPacket & { slug: string })[]>("SELECT slug FROM essay_imports");
  const imported = new Set(rows.map(({ slug }) => slug));
  const missing = newestFirst.filter(({ slug }) => !imported.has(slug)).reverse();
  if (missing.length === 0) return 0;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    for (const essay of missing) {
      const [existing] = await connection.execute<RowDataPacket[]>("SELECT 1 FROM blogs WHERE slug = ?", [essay.slug]);
      if (existing.length === 0) {
        await insert(connection, { ...columnsOf(essay, essay.slug), is_sample: essay.is_sample ? 1 : 0 });
      }
      await connection.execute("INSERT INTO essay_imports (slug) VALUES (?)", [essay.slug]);
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  return missing.length;
}
