import { useEffect } from "react";
import { getSiteConfig } from "@/config/siteConfig";
import { applyHead } from "@/services/head";
import type { PageMeta } from "@/types/seo";

/** Keeps the title, description, and share tags in step with the current page. */
export function useDocumentHead(meta: PageMeta): void {
  useEffect(() => {
    applyHead(document, meta, getSiteConfig().siteUrl);
  }, [meta]);
}
