export type JsonLd = Readonly<Record<string, unknown>>;

/** Everything a page puts in the document head. */
export interface PageMeta {
  /** Site path of the page, used for the canonical link and to recognise prerendered HTML. */
  readonly path: string;
  readonly title: string;
  /** Title in link previews; the page title when left out. */
  readonly ogTitle?: string;
  readonly description?: string;
  readonly ogDescription?: string;
  readonly ogType: "website" | "article";
  readonly publishedTime?: string;
  /** Picture in link previews: a site path or a full address. The site's own picture when left out. */
  readonly image?: string;
  readonly noindex?: boolean;
  readonly jsonLd?: JsonLd;
}

export type HeadTag =
  | { readonly tag: "title"; readonly text: string }
  | { readonly tag: "meta"; readonly attrs: Readonly<Record<string, string>> }
  | { readonly tag: "link"; readonly attrs: Readonly<Record<string, string>> }
  | { readonly tag: "jsonld"; readonly json: JsonLd };
