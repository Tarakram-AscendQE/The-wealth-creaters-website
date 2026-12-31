/** Essays as the database keeps them and the API sends them. */

/** A TipTap document: what the studio's editor reads and writes. */
export interface RichNode {
  readonly type: string;
  readonly attrs?: Readonly<Record<string, unknown>>;
  readonly content?: readonly RichNode[];
  readonly marks?: readonly { readonly type: string; readonly attrs?: Readonly<Record<string, unknown>> }[];
  readonly text?: string;
}

/** The site's subjects (frontend/src/constants/subjects.ts). */
export const TOPICS: readonly string[] = ["stock-markets", "personal-finance", "real-estate", "careers"];

/** What an author writes. The names with _en are in English, which may be empty; the others are in Telugu. */
export interface BlogFields {
  /** Page name: the essay lives at /blog/<slug>.html. */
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
  readonly written_in: "te" | "en";
}

/** An essay in a list: everything but its text. */
export interface BlogSummary extends Omit<BlogFields, "content" | "content_en"> {
  readonly blog_id: number;
  readonly has_english: boolean;
  /** Reading time. */
  readonly minutes: number;
  /** A sample that still needs approval. */
  readonly is_sample: boolean;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface Blog extends BlogSummary {
  readonly content: RichNode;
  readonly content_en: RichNode | null;
}

/** An essay kept in the repository, to be copied into the database. */
export interface BuiltInEssay extends BlogFields {
  readonly is_sample: boolean;
}
