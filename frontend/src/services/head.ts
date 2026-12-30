/**
 * The document head for each page: one list of tags, rendered to HTML when a page is written (by the
 * build or the essay composer) and applied to the live document on client-side navigation.
 */
import { PUBLIC_FILES, SITE_NAME } from "@/constants/site";
import type { HeadTag, PageMeta } from "@/types/seo";
import { escapeHtml, jsonForScript } from "@/utils/html";

const MANAGED = "data-head";

export function headTags(meta: PageMeta, siteUrl: string): HeadTag[] {
  const tags: HeadTag[] = [{ tag: "title", text: meta.title }];
  if (meta.noindex) {
    tags.push({ tag: "meta", attrs: { name: "robots", content: "noindex,nofollow" } });
    return tags;
  }
  const url = siteUrl + meta.path;
  const description = meta.description ?? "";
  tags.push(
    { tag: "meta", attrs: { name: "description", content: description } },
    { tag: "link", attrs: { rel: "canonical", href: url } },
    { tag: "meta", attrs: { property: "og:type", content: meta.ogType } },
    { tag: "meta", attrs: { property: "og:site_name", content: SITE_NAME } },
    { tag: "meta", attrs: { property: "og:title", content: meta.ogTitle ?? meta.title } },
    { tag: "meta", attrs: { property: "og:description", content: meta.ogDescription ?? description } },
    { tag: "meta", attrs: { property: "og:url", content: url } },
    {
      tag: "meta",
      attrs: { property: "og:image", content: new URL(meta.image ?? PUBLIC_FILES.ogImage, siteUrl).href },
    },
    { tag: "meta", attrs: { property: "og:locale", content: "te_IN" } },
  );
  if (meta.publishedTime) {
    tags.push({ tag: "meta", attrs: { property: "article:published_time", content: meta.publishedTime } });
  }
  if (meta.jsonLd) tags.push({ tag: "jsonld", json: meta.jsonLd });
  return tags;
}

export function renderHeadHtml(tags: readonly HeadTag[]): string {
  return tags
    .map((tag) => {
      switch (tag.tag) {
        case "title":
          return `<title>${escapeHtml(tag.text)}</title>`;
        case "meta":
        case "link": {
          const attrs = Object.entries(tag.attrs).map(([key, value]) => `${key}="${escapeHtml(value)}"`);
          return `<${tag.tag} ${MANAGED} ${attrs.join(" ")}>`;
        }
        case "jsonld":
          return `<script ${MANAGED} type="application/ld+json">${jsonForScript(tag.json)}</script>`;
      }
    })
    .join("\n    ");
}

/** Replaces the managed head tags of a live document. */
export function applyHead(doc: Document, meta: PageMeta, siteUrl: string): void {
  doc.head.querySelectorAll(`[${MANAGED}]`).forEach((element) => {
    element.remove();
  });
  for (const tag of headTags(meta, siteUrl)) {
    if (tag.tag === "title") {
      doc.title = tag.text;
      continue;
    }
    const element = doc.createElement(tag.tag === "jsonld" ? "script" : tag.tag);
    element.setAttribute(MANAGED, "");
    if (tag.tag === "jsonld") {
      element.setAttribute("type", "application/ld+json");
      element.textContent = JSON.stringify(tag.json);
    } else {
      for (const [key, value] of Object.entries(tag.attrs)) element.setAttribute(key, value);
    }
    doc.head.append(element);
  }
}
