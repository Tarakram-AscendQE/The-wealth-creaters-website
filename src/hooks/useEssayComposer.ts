import { useState } from "react";
import { STORAGE_KEYS } from "@/constants/dom";
import { createEssayFiles, DEFAULT_AUTHOR, draftProblem, type EssayDraft, type EssayFiles } from "@/services/composer";
import { getPublishedEssays } from "@/services/essays";
import { readStored, store } from "@/services/storage";
import type { Localized } from "@/types/content";
import { todayIso } from "@/utils/date";
import { slugify } from "@/utils/essayMarkup";

export const EMPTY_DRAFT: EssayDraft = {
  titleTe: "",
  titleEn: "",
  authorTe: DEFAULT_AUTHOR.te,
  authorEn: DEFAULT_AUTHOR.en,
  date: "",
  subject: "",
  slug: "",
  bodyTe: "",
  bodyEn: "",
  summaryTe: "",
  summaryEn: "",
};

/** The author name last used on this device, or null. */
function savedAuthor(): Localized | null {
  try {
    const saved: unknown = JSON.parse(readStored(STORAGE_KEYS.author) ?? "null");
    if (typeof saved !== "object" || saved === null) return null;
    const { te, en } = saved as Partial<Record<keyof Localized, unknown>>;
    return typeof te === "string" && typeof en === "string" ? { te, en } : null;
  } catch {
    return null;
  }
}

/** A new draft: dated today, by the last author. */
export function startDraft(): EssayDraft {
  const author = savedAuthor() ?? DEFAULT_AUTHOR;
  return { ...EMPTY_DRAFT, date: todayIso(), authorTe: author.te, authorEn: author.en };
}

function readyMessage({ essay, pageName, replaces }: EssayFiles): string {
  return [
    `Files are ready below: ${pageName} and posts.js.`,
    replaces ? "This replaces the essay already published under that page name." : "",
    essay.body.en ? "" : "No English translation was given; you can publish again later with it.",
  ]
    .filter(Boolean)
    .join(" ");
}

export function useEssayComposer(initial: EssayDraft) {
  const [draft, setDraft] = useState(initial);
  const [slugChosen, setSlugChosen] = useState(false);
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<EssayFiles | null>(null);

  const change = (field: keyof EssayDraft, value: string) => {
    if (field === "slug") setSlugChosen(true);
    setDraft((current) => ({
      ...current,
      [field]: value,
      // The page name follows the English title until someone types one.
      ...(field === "titleEn" && !slugChosen ? { slug: slugify(value) } : {}),
    }));
  };

  const create = async (): Promise<void> => {
    const problem = draftProblem(draft);
    if (problem) {
      setMessage(problem);
      return;
    }
    try {
      const made = await createEssayFiles(draft, files?.published ?? getPublishedEssays());
      store(STORAGE_KEYS.author, JSON.stringify(made.essay.author));
      setDraft((current) => ({ ...current, slug: made.essay.slug }));
      setFiles(made);
      setMessage(readyMessage(made));
    } catch {
      setMessage(
        "The files could not be made because the page template did not load. Open this page on the published website, check the connection, and try again.",
      );
    }
  };

  return { draft, change, create, message, setMessage, files };
}
