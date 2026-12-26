import type { SubjectId } from "@/constants/subjects";
import type { Localized } from "./content";

/** One entry of the essay list, as stored in blog/posts.js. */
export interface EssaySummary {
  /** Page name: the essay lives at /blog/<slug>.html. */
  readonly slug: string;
  /** YYYY-MM-DD */
  readonly date: string;
  readonly title: Localized;
  readonly summary: Localized;
  readonly author: Localized;
  /** The subject it is filed under. An essay without one is listed only under "All". */
  readonly subject?: SubjectId;
  /** Reading time. */
  readonly minutes: number;
  /** Marks a sample that still needs approval; the tag shows only in preview mode. */
  readonly sample?: boolean;
}

export interface Essay extends EssaySummary {
  /** Plain text with the composer's writing rules (see utils/essayMarkup.ts). English may be empty. */
  readonly body: Localized;
}
