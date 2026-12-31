/** Between the essays of the API and the essays the pages show. */
import { isSubjectId } from "@/constants/subjects";
import type { Blog, BlogSummary, BuiltInEssay } from "@/types/blog";
import type { Language } from "@/types/content";
import type { Essay, EssaySummary } from "@/types/essay";
import { hasText, toDocument } from "@/utils/essayDocument";

type SummaryFields = Pick<
  BlogSummary,
  | "slug"
  | "published_on"
  | "title"
  | "title_en"
  | "excerpt"
  | "excerpt_en"
  | "author_name"
  | "author_name_en"
  | "topic"
  | "minutes"
  | "is_sample"
  | "cover_image_url"
>;

export function summaryOfBlog(blog: SummaryFields): EssaySummary {
  return {
    slug: blog.slug,
    date: blog.published_on,
    title: { te: blog.title, en: blog.title_en },
    summary: { te: blog.excerpt, en: blog.excerpt_en },
    author: { te: blog.author_name, en: blog.author_name_en },
    ...(isSubjectId(blog.topic) ? { subject: blog.topic } : {}),
    minutes: blog.minutes,
    ...(blog.is_sample ? { sample: true } : {}),
    ...(blog.cover_image_url ? { cover: blog.cover_image_url } : {}),
  };
}

/** The studio is in English: an essay goes by its Telugu heading only while it has no English one. */
export function studioHeading({ title, title_en }: Pick<BlogSummary, "title" | "title_en">): {
  readonly title: string;
  readonly language: Language;
} {
  return title_en ? { title: title_en, language: "en" } : { title, language: "te" };
}

export function essayOfBlog(blog: SummaryFields & Pick<Blog, "content" | "content_en" | "written_in">): Essay {
  return {
    ...summaryOfBlog(blog),
    ...(blog.written_in === "en" ? { writtenIn: "en" } : {}),
    body: { te: blog.content, en: blog.content_en ?? "" },
  };
}

export function blogOfEssay(essay: Essay): BuiltInEssay {
  return {
    slug: essay.slug,
    title: essay.title.te,
    title_en: essay.title.en,
    excerpt: essay.summary.te,
    excerpt_en: essay.summary.en,
    content: toDocument(essay.body.te),
    content_en: hasText(essay.body.en) ? toDocument(essay.body.en) : null,
    author_name: essay.author.te,
    author_name_en: essay.author.en,
    topic: essay.subject ?? "",
    cover_image_url: essay.cover ?? null,
    published_on: essay.date,
    written_in: essay.writtenIn ?? "te",
    is_sample: essay.sample ?? false,
  };
}
