import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/constants/dom";
import { DEFAULT_AUTHOR } from "@/services/composer";
import { savedAuthor } from "@/services/savedAuthor";
import { store } from "@/services/storage";
import type { Blog, BlogFields, RichNode } from "@/types/blog";
import { todayIso } from "@/utils/date";
import { automaticSummary } from "@/utils/essayDocument";
import { pageNameOf } from "@/utils/essayMarkup";

/** Everything about an essay except its text, which the text editors keep. */
export type EssayForm = Omit<BlogFields, "content" | "content_en">;

/** Empty for a summary made of the first lines, so that saving makes it again from the lines as they are then. */
const ownSummary = (summary: string, text: RichNode | null): string =>
  text && summary === automaticSummary(text) ? "" : summary;

function startForm(blog: Blog | null): EssayForm {
  const author = savedAuthor() ?? DEFAULT_AUTHOR;
  return {
    slug: blog?.slug ?? "",
    title: blog?.title ?? "",
    title_en: blog?.title_en ?? "",
    excerpt: blog ? ownSummary(blog.excerpt, blog.content) : "",
    excerpt_en: blog ? ownSummary(blog.excerpt_en, blog.content_en) : "",
    author_name: blog?.author_name ?? author.te,
    author_name_en: blog?.author_name_en ?? author.en,
    topic: blog?.topic ?? "",
    cover_image_url: blog?.cover_image_url ?? null,
    published_on: blog?.published_on ?? todayIso(),
    written_in: blog?.written_in ?? "te",
  };
}

export function useEssayForm(blog: Blog | null) {
  const [form, setForm] = useState(() => startForm(blog));
  const [slugChosen, setSlugChosen] = useState(blog !== null);

  const change = (changes: Partial<EssayForm>) => {
    if (changes.slug !== undefined) setSlugChosen(true);
    setForm((current) => ({
      ...current,
      ...changes,
      // The page name of a new essay follows the English title until someone types one.
      ...(changes.title_en !== undefined && !slugChosen ? { slug: pageNameOf(changes.title_en) } : {}),
    }));
  };

  return {
    form,
    change,
    /** New essays start with the last author. */
    rememberAuthor: () => {
      store(STORAGE_KEYS.author, JSON.stringify({ te: form.author_name, en: form.author_name_en }));
    },
  };
}

/** Has the browser ask before the page is closed or left while `hasChanges` says so. */
export function useLeaveWarning(hasChanges: () => boolean): void {
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (hasChanges()) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
    };
  });
}
