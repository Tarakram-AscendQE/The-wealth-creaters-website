/** Page addresses. They are the original site's, so every existing link keeps working on any static host. */
export const ROUTES = {
  home: "/",
  essays: "/blog/",
  composer: "/blog/compose.html",
  notFound: "/404.html",
} as const;

/** Sections of the home page that other pages link to. */
export const SECTIONS = {
  home: "home",
  start: "start",
  subjects: "pillars",
  shows: "shows",
  essays: "essays",
  pledge: "pledge",
  scamCheck: "scam-check",
  compounding: "compounding",
  events: "events",
  team: "team",
  questions: "questions",
  partners: "work-with-us",
  join: "join",
} as const;

export type SectionId = (typeof SECTIONS)[keyof typeof SECTIONS];

/** Address fragments that open the launch film: for a visitor, and for the launch event's screen. */
export const LAUNCH_HASH = { film: "#launch", stage: "#stage" } as const;

export function essayPath(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}.html`;
}

/** One form for each page address: no index.html, and a trailing slash on folders. */
export function normalizePath(pathname: string): string {
  const path = pathname.replace(/\/index\.html$/, "/");
  return path === "/blog" ? ROUTES.essays : path;
}

export function isHome(pathname: string): boolean {
  return normalizePath(pathname) === ROUTES.home;
}

/** The essay a /blog/<slug>.html address names, or null for any other address. */
export function essaySlugOf(pathname: string): string | null {
  const path = normalizePath(pathname);
  if (path === ROUTES.composer) return null;
  const match = /^\/blog\/([^/]+?)(?:\.html)?$/.exec(path);
  return match?.[1] ?? null;
}
