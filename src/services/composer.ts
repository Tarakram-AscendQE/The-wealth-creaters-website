/** Turns what was typed in the composer into the two files that publish an essay. */
import { getSiteConfig } from "@/config/siteConfig";
import type { SubjectId } from "@/constants/subjects";
import type { Essay, EssaySummary } from "@/types/essay";
import { readingMinutes, slugify, summarize } from "@/utils/essayMarkup";
import { postsFile, toSummary } from "./essayFiles";
import { newestFirst } from "./essays";

export interface EssayDraft {
  readonly titleTe: string;
  readonly titleEn: string;
  readonly authorTe: string;
  readonly authorEn: string;
  readonly date: string;
  /** Empty until one is chosen. */
  readonly subject: SubjectId | "";
  readonly slug: string;
  readonly bodyTe: string;
  readonly bodyEn: string;
  readonly summaryTe: string;
  readonly summaryEn: string;
}

export const DEFAULT_AUTHOR = { te: "TWC డెస్క్", en: "TWC Desk" } as const;

/** Files in the blog folder that an essay must not replace. */
const RESERVED = /^(index|compose|posts)$/;

export function draftProblem(draft: EssayDraft): string | null {
  if (!draft.titleTe.trim() || !draft.bodyTe.trim()) return "Add the Telugu title and the Telugu essay first.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) return "Choose the date.";
  if (!draft.subject) return "Choose the subject.";
  return null;
}

function chooseSlug(draft: EssayDraft, published: readonly EssaySummary[]): string {
  const asked = slugify(draft.slug) || slugify(draft.titleEn);
  const slug = asked || `essay-${draft.date}`;
  if (asked) return RESERVED.test(slug) ? `essay-${slug}` : slug;
  // A page name made up for the author must not land on a different essay that already uses it.
  const title = draft.titleTe.trim();
  const taken = (name: string) => published.some((essay) => essay.slug === name && essay.title.te !== title);
  let candidate = slug;
  for (let n = 2; taken(candidate); n += 1) candidate = `${slug}-${n}`;
  return candidate;
}

export function essayFromDraft(draft: EssayDraft, published: readonly EssaySummary[]): Essay {
  const body = { te: draft.bodyTe.trim(), en: draft.bodyEn.trim() };
  return {
    slug: chooseSlug(draft, published),
    date: draft.date,
    title: { te: draft.titleTe.trim(), en: draft.titleEn.trim() },
    summary: {
      te: draft.summaryTe.trim() || summarize(body.te),
      en: draft.summaryEn.trim() || summarize(body.en),
    },
    author: {
      te: draft.authorTe.trim() || DEFAULT_AUTHOR.te,
      en: draft.authorEn.trim() || DEFAULT_AUTHOR.en,
    },
    ...(draft.subject ? { subject: draft.subject } : {}),
    minutes: readingMinutes(body.te),
    body,
  };
}

export interface EssayFiles {
  readonly essay: Essay;
  readonly pageName: string;
  readonly page: string;
  readonly posts: string;
  /** The list after publishing, so a second essay made in the same sitting keeps this one. */
  readonly published: readonly EssaySummary[];
  readonly replaces: boolean;
}

/** Makes the files from the page template on this host. The page writer is loaded only when it is needed. */
export async function createEssayFiles(draft: EssayDraft, current: readonly EssaySummary[]): Promise<EssayFiles> {
  const { isPageTemplate, TEMPLATE_PATH, writeEssayPage } = await import("./pageWriter");
  const response = await fetch(TEMPLATE_PATH);
  const template = await response.text();
  if (!response.ok || !isPageTemplate(template)) throw new Error("The page template is missing.");

  const essay = essayFromDraft(draft, current);
  const others = current.filter(({ slug }) => slug !== essay.slug);
  const published = newestFirst([toSummary(essay), ...others]);
  return {
    essay,
    pageName: `${essay.slug}.html`,
    page: writeEssayPage(template, essay, getSiteConfig().siteUrl),
    posts: postsFile(published),
    published,
    replaces: others.length < current.length,
  };
}
