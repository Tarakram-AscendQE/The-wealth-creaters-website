/**
 * Writes a finished page: the page template with the content, head tags, and essay data filled in.
 * The build uses it for every page, and the essay composer for each new essay.
 */
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import App from "@/App";
import { isTeamTool } from "@/constants/routes";
import { COMPOSER_META, essayMeta, NOT_FOUND_META, PUBLIC_PAGES, STUDIO_META } from "@/routes/pageMeta";
import type { Essay } from "@/types/essay";
import type { PageMeta } from "@/types/seo";
import { essayDataScript } from "./essayFiles";
import { headTags, renderHeadHtml } from "./head";

/** The built page without content, kept on the host for the composer. */
export const TEMPLATE_PATH = "/assets/page-template.html";

const TELUGU_PAGE = '<html lang="te" data-lang="te">';
const ENGLISH_PAGE = '<html lang="en" data-lang="en">';

const SLOTS = {
  head: "<!--app-head-->",
  html: "<!--app-html-->",
  data: "<!--app-data-->",
  root: '<div id="root">',
} as const;

export const STATIC_PAGES: readonly PageMeta[] = [...PUBLIC_PAGES, COMPOSER_META, STUDIO_META, NOT_FOUND_META];

export function isPageTemplate(html: string): boolean {
  return Object.values(SLOTS).every((slot) => html.includes(slot));
}

function fill(template: string, meta: PageMeta, siteUrl: string, essay: Essay | null): string {
  const content = renderToString(
    <StrictMode>
      <StaticRouter location={meta.path}>
        <App essay={essay} />
      </StaticRouter>
    </StrictMode>,
  );
  // Replacements are functions so that "$" in the content is never read as a pattern.
  return template
    .replace(TELUGU_PAGE, () => (isTeamTool(meta.path) ? ENGLISH_PAGE : TELUGU_PAGE))
    .replace(SLOTS.head, () => renderHeadHtml(headTags(meta, siteUrl)))
    .replace(SLOTS.root, () => `<div id="root" data-page="${meta.path}">`)
    .replace(SLOTS.html, () => content)
    .replace(SLOTS.data, () => (essay ? essayDataScript(essay) : ""));
}

export function writeStaticPage(template: string, meta: PageMeta, siteUrl: string): string {
  return fill(template, meta, siteUrl, null);
}

export function writeEssayPage(template: string, essay: Essay, siteUrl: string): string {
  return fill(template, essayMeta(essay), siteUrl, essay);
}
