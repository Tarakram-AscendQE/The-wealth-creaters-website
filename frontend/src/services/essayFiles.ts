/** Text of the files that publish an essay. Shared by the build and the essay composer. */
import { ESSAY_DATA_ID } from "@/constants/dom";
import type { Essay, EssaySummary } from "@/types/essay";
import { jsonForScript } from "@/utils/html";

/** The list entry of an essay: everything except its body. */
export function toSummary(essay: EssaySummary): EssaySummary {
  const { slug, date, title, summary, author, subject, minutes, sample } = essay;
  return {
    slug,
    date,
    title,
    summary,
    author,
    ...(subject ? { subject } : {}),
    minutes,
    ...(sample ? { sample } : {}),
  };
}

/** blog/posts.js */
export function postsFile(essays: readonly EssaySummary[]): string {
  return `/* The list of essays, newest first. blog/compose.html writes this file for you.
   To remove an essay: delete its block here and delete its .html file. */
window.TWC_POSTS = ${JSON.stringify(essays.map(toSummary), null, 2)};
`;
}

/** The essay's data, carried inside its own page. */
export function essayDataScript(essay: Essay): string {
  return `<script type="application/json" id="${ESSAY_DATA_ID}">${jsonForScript(essay)}</script>`;
}
