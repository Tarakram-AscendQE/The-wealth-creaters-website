import type { SubjectId } from "@/constants/subjects";
import type { RichNode } from "./blog";
import type { Language, Localized } from "./content";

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
  /** Address of the cover picture. */
  readonly cover?: string;
}

/** Plain text with the composer's writing rules (utils/essayMarkup.ts), or a document made in the studio. */
export type EssayText = string | RichNode;

export interface Essay extends EssaySummary {
  /** The language the author wrote in, when it is not Telugu. */
  readonly writtenIn?: "en";
  /** English may be empty. */
  readonly body: Readonly<Record<Language, EssayText>>;
}
