/**
 * Essays in the browser. The list comes from blog/posts.js and each essay from its own page. The server writes both from
 * the database, so an essay published in the studio appears without rebuilding the site.
 */
import { ESSAY_DATA_ID } from "@/constants/dom";
import { essayPath } from "@/constants/routes";
import { isSubjectId, SUBJECT_IDS, SUBJECT_NAMES, type SubjectId } from "@/constants/subjects";
import type { Localized } from "@/types/content";
import type { Essay, EssaySummary } from "@/types/essay";
import { hasText, readEssayText, safeImage } from "@/utils/essayDocument";

type Fields = Readonly<Record<string, unknown>>;

const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null;

function localized(value: unknown): Localized {
  const { te, en } = isFields(value) ? value : {};
  return { te: typeof te === "string" ? te : "", en: typeof en === "string" ? en : "" };
}

/** posts.js can be edited by hand, so entries are checked; one without a page name is left out. */
export function readSummary(value: unknown): EssaySummary | null {
  if (!isFields(value) || typeof value.slug !== "string" || !value.slug) return null;
  const cover = safeImage(value.cover);
  return {
    slug: value.slug,
    date: typeof value.date === "string" ? value.date : "",
    title: localized(value.title),
    summary: localized(value.summary),
    author: localized(value.author),
    ...(isSubjectId(value.subject) ? { subject: value.subject } : {}),
    minutes: typeof value.minutes === "number" && value.minutes > 0 ? value.minutes : 1,
    ...(value.sample ? { sample: true } : {}),
    ...(cover ? { cover } : {}),
  };
}

export function readEssay(value: unknown): Essay | null {
  const summary = readSummary(value);
  if (!summary || !isFields(value)) return null;
  const { te, en } = isFields(value.body) ? value.body : {};
  const body = { te: readEssayText(te), en: readEssayText(en) };
  return hasText(body.te) ? { ...summary, ...(value.writtenIn === "en" ? { writtenIn: "en" } : {}), body } : null;
}

export function newestFirst<T extends EssaySummary>(essays: readonly T[]): T[] {
  return [...essays].sort((a, b) => b.date.localeCompare(a.date));
}

/** Up to three other essays to read next: on the same subject first, and then the newest. */
export function relatedEssays(essay: EssaySummary, all: readonly EssaySummary[]): EssaySummary[] {
  const others = newestFirst(all.filter(({ slug }) => slug !== essay.slug));
  const sameSubject = others.filter(({ subject }) => subject !== undefined && subject === essay.subject);
  return [...new Set([...sameSubject, ...others])].slice(0, 3);
}

/** The essays whose title, summary, subject or author has every word that was typed, in either language. */
export function searchEssays(essays: readonly EssaySummary[], typed: string): readonly EssaySummary[] {
  const words = typed.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return essays;
  return essays.filter(({ title, summary, author, subject }) => {
    const subjectName = subject ? SUBJECT_NAMES[subject] : { te: "", en: "" };
    const text = [title, summary, author, subjectName]
      .map(({ te, en }) => `${te} ${en}`)
      .join(" ")
      .toLocaleLowerCase();
    return words.every((word) => text.includes(word));
  });
}

/** The subjects that have at least one essay, in the site's order. */
export function subjectsOf(essays: readonly EssaySummary[]): SubjectId[] {
  return SUBJECT_IDS.filter((id) => essays.some(({ subject }) => subject === id));
}

let published: readonly EssaySummary[] | undefined;

/** The published essays, newest first. */
export function getPublishedEssays(): readonly EssaySummary[] {
  published ??= newestFirst(
    (Array.isArray(window.TWC_POSTS) ? window.TWC_POSTS : []).flatMap((entry) => readSummary(entry) ?? []),
  );
  return published;
}

/** The essay carried by an essay page, if it is one. */
export function essayInPage(page: Document): Essay | null {
  const data = page.getElementById(ESSAY_DATA_ID)?.textContent;
  if (!data) return null;
  try {
    return readEssay(JSON.parse(data));
  } catch {
    return null;
  }
}

const loaded = new Map<string, Essay>();

/** An essay already loaded in this visit, so going back to it is instant. */
export function getLoadedEssay(slug: string): Essay | undefined {
  return loaded.get(slug);
}

/** Loads an essay from its own page. Null when there is no such essay. */
export async function fetchEssay(slug: string, signal: AbortSignal): Promise<Essay | null> {
  const response = await fetch(essayPath(slug), { signal, headers: { Accept: "text/html" } });
  if (!response.ok) return null;
  const essay = essayInPage(new DOMParser().parseFromString(await response.text(), "text/html"));
  if (essay?.slug !== slug) return null;
  loaded.set(slug, essay);
  return essay;
}
