import type { SubjectId } from "./subjects";

/** Page addresses. The essays and the composer keep the original site's, so existing links go on working. */
export const ROUTES = {
  home: "/",
  start: "/start-here/",
  subjects: "/subjects/",
  shows: "/shows/",
  essays: "/blog/",
  pledge: "/our-word/",
  events: "/events/",
  composer: "/blog/compose.html",
  studio: "/blog-admin/",
  notFound: "/404.html",
} as const;

/** Pages that were sections of the home page. */
const SECTION_PAGES: readonly string[] = [ROUTES.start, ROUTES.subjects, ROUTES.shows, ROUTES.pledge, ROUTES.events];

/** Addresses that are folders, and so end in a slash. */
const FOLDERS: readonly string[] = [...SECTION_PAGES, ROUTES.essays, ROUTES.studio];

/** Sections that links point to, by the page they are on. */
export const SECTIONS = {
  // Home
  home: "home",
  essays: "essays",
  team: "team",
  questions: "questions",
  partners: "work-with-us",
  join: "join",
  // Start here
  words: "words",
  compounding: "compounding",
  // Our word
  scamCheck: "scam-check",
  moneyLost: "money-lost",
} as const;

export type SectionId = (typeof SECTIONS)[keyof typeof SECTIONS];

/** Sections that were part of the home page, whose links are already in messages and posts. */
const MOVED_SECTIONS: Readonly<Record<string, string>> = {
  "#start": ROUTES.start,
  "#compounding": `${ROUTES.start}#${SECTIONS.compounding}`,
  "#pillars": ROUTES.subjects,
  "#shows": ROUTES.shows,
  "#pledge": ROUTES.pledge,
  "#scam-check": `${ROUTES.pledge}#${SECTIONS.scamCheck}`,
  "#events": ROUTES.events,
};

/** Where a section of the old one-page home page lives now, or null if its fragment names none. */
export function movedSection(hash: string): string | null {
  return MOVED_SECTIONS[hash] ?? null;
}

/** Address fragments that open the launch film: for a visitor, and for the launch event's screen. */
export const LAUNCH_HASH = { film: "#launch", stage: "#stage" } as const;

export function essayPath(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}.html`;
}

/** The essays page with one subject chosen. */
export function essaysOnSubject(subject: SubjectId): string {
  return `${ROUTES.essays}?subject=${subject}`;
}

/** One form for each page address: no index.html, and a trailing slash on folders. */
export function normalizePath(pathname: string): string {
  const path = pathname.replace(/\/index\.html$/, "/");
  return FOLDERS.includes(`${path}/`) ? `${path}/` : path;
}

export function isHome(pathname: string): boolean {
  return normalizePath(pathname) === ROUTES.home;
}

/** True on a page and on everything inside it, such as an essay inside the essays page. */
export function isWithin(pathname: string, page: string): boolean {
  return normalizePath(pathname).startsWith(page);
}

/** The team's own tools: in English only, and not linked from the site. */
export function isTeamTool(pathname: string): boolean {
  const path = normalizePath(pathname);
  return path === ROUTES.composer || path === ROUTES.studio;
}

/** The home page and the pages that were its sections: the countdown and the launch film cover these. */
export function hasLaunchFilm(pathname: string): boolean {
  return isHome(pathname) || SECTION_PAGES.some((page) => isWithin(pathname, page));
}

/** The essay a /blog/<slug>.html address names, or null for any other address. */
export function essaySlugOf(pathname: string): string | null {
  const path = normalizePath(pathname);
  if (path === ROUTES.composer) return null;
  const match = /^\/blog\/([^/]+?)(?:\.html)?$/.exec(path);
  return match?.[1] ?? null;
}
