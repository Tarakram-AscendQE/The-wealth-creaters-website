/** Essays as the API sends and takes them (backend/src/models/Blog.ts). */

import type { Language } from "./content";

/** A TipTap document: what the studio's editor reads and writes. */
export interface RichNode {
  readonly type: string;
  readonly attrs?: Readonly<Record<string, unknown>>;
  readonly content?: readonly RichNode[];
  readonly marks?: readonly RichMark[];
  readonly text?: string;
}

export interface RichMark {
  readonly type: string;
  readonly attrs?: Readonly<Record<string, unknown>>;
}

/** What an author writes. The names with _en are in English, which may be empty; the others are in Telugu. */
export interface BlogFields {
  readonly slug: string;
  readonly title: string;
  readonly title_en: string;
  readonly excerpt: string;
  readonly excerpt_en: string;
  readonly content: RichNode;
  readonly content_en: RichNode | null;
  readonly author_name: string;
  readonly author_name_en: string;
  readonly topic: string;
  readonly cover_image_url: string | null;
  /** YYYY-MM-DD */
  readonly published_on: string;
  /** The language the author wrote in. The other one is its translation. */
  readonly written_in: Language;
}

/** The parts of an essay that are translated. */
export type EssayWords = Pick<BlogFields, "title" | "excerpt" | "content">;

export interface BlogSummary extends Omit<BlogFields, "content" | "content_en"> {
  readonly blog_id: number;
  readonly has_english: boolean;
  readonly minutes: number;
  readonly is_sample: boolean;
}

export interface Blog extends BlogSummary {
  readonly content: RichNode;
  readonly content_en: RichNode | null;
}

/** An essay kept in the repository, which the backend copies into its database once. */
export interface BuiltInEssay extends BlogFields {
  readonly is_sample: boolean;
}
