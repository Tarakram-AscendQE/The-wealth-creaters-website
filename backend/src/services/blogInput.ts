/** Reads an essay sent by the studio. The request is untrusted: every field is checked. */
import { ApiError } from "../middleware/errorHandler.ts";
import { TOPICS, type BlogFields } from "../models/Blog.ts";
import { cleanDocument, documentText, hasImage, isSafeImage, summarize } from "./document.ts";

const TITLE_MAX = 255;
const EXCERPT_MAX = 500;
const AUTHOR_MAX = 100;
const DEFAULT_AUTHOR = { te: "TWC డెస్క్", en: "TWC Desk" } as const;

/** A page name: small English letters, digits and hyphens. Empty when the text has none, as in a Telugu title. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/** A page name from a title. Empty for a Telugu title with a number in it: the number alone says nothing. */
function nameFromTitle(title: string): string {
  const name = slugify(title);
  return /[a-z]/.test(name) ? name : "";
}

/** Today in India, as YYYY-MM-DD. */
export function todayInIndia(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function isDate(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/**
 * The essay to save: what was sent, and for what was not sent, `current` (the essay being changed).
 * Fields an author may leave empty are filled in: the summary, the page name, the author and the date.
 */
export function readBlogFields(body: unknown, current?: BlogFields): BlogFields {
  const sent = (typeof body === "object" && body !== null ? body : {}) as Readonly<Record<string, unknown>>;
  const text = (name: keyof BlogFields, label: string, max: number): string => {
    const value = name in sent ? sent[name] : current?.[name];
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (trimmed.length > max) throw new ApiError(422, `${label} can have at most ${max} characters.`);
    return trimmed;
  };

  const title = text("title", "The Telugu title", TITLE_MAX);
  if (!title) throw new ApiError(422, "Add the Telugu title.");
  const titleEn = text("title_en", "The English title", TITLE_MAX);

  const content = "content" in sent ? cleanDocument(sent.content) : (current?.content ?? cleanDocument(null));
  if (!documentText(content) && !hasImage(content)) throw new ApiError(422, "Write the essay in Telugu.");
  const translation = "content_en" in sent ? cleanDocument(sent.content_en) : (current?.content_en ?? null);
  const contentEn = translation && (documentText(translation) || hasImage(translation)) ? translation : null;

  const named = slugify(text("slug", "The page name", TITLE_MAX) || (current?.slug ?? ""));
  const slug = named || nameFromTitle(titleEn) || nameFromTitle(title);
  if (!slug) throw new ApiError(422, "Add a page name in English letters, such as gold-and-chits.");

  const topic = text("topic", "The subject", 50);
  if (topic && !TOPICS.includes(topic)) throw new ApiError(422, "Choose one of the site's subjects.");

  const cover = text("cover_image_url", "The address of the cover picture", 500);
  if (cover && !isSafeImage(cover)) throw new ApiError(422, "Upload the cover picture again.");

  const date = text("published_on", "The date", 10) || todayInIndia();
  if (!isDate(date)) throw new ApiError(422, "Write the date as year-month-day.");

  const summaryEn = text("excerpt_en", "The English summary", EXCERPT_MAX);
  // Without a title and a text there is no English, whatever is left of it.
  const hasEnglish = titleEn !== "" || contentEn !== null;

  const author = text("author_name", "The author", AUTHOR_MAX);
  const authorEn = text("author_name_en", "The author in English", AUTHOR_MAX);
  return {
    slug,
    title,
    title_en: titleEn,
    excerpt: text("excerpt", "The Telugu summary", EXCERPT_MAX) || summarize(content),
    excerpt_en: hasEnglish ? summaryEn || (contentEn ? summarize(contentEn) : "") : "",
    content,
    content_en: contentEn,
    author_name: author || DEFAULT_AUTHOR.te,
    author_name_en: authorEn || (author ? "" : DEFAULT_AUTHOR.en),
    topic,
    cover_image_url: cover || null,
    published_on: date,
    written_in: hasEnglish && text("written_in", "The language", 2) === "en" ? "en" : "te",
  };
}
