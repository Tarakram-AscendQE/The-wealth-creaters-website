/** Title, description, and link-preview details for every page. */
import { essayPath, ROUTES } from "@/constants/routes";
import { DEFAULT_SITE_URL, SITE_NAME, SITE_NAME_TE, SITE_SHORT_NAME } from "@/constants/site";
import type { Language } from "@/types/content";
import type { Essay } from "@/types/essay";
import type { PageMeta } from "@/types/seo";

const withSiteName = (title: string) => `${title} | ${SITE_NAME}`;

export const HOME_META: PageMeta = {
  path: ROUTES.home,
  title: SITE_NAME,
  ogTitle: `${SITE_NAME} | ${SITE_NAME_TE}`,
  description:
    "The Wealth Creaters: Telugu interviews, podcasts, live analysis and workshops on stock markets, personal finance, real estate and careers.",
  ogDescription: "డబ్బు గురించి నిజం, మన తెలుగులో. స్టాక్ మార్కెట్, పొదుపు, బంగారం, భూమి, కెరీర్‌పై ఇంటర్వ్యూలు, పాడ్‌కాస్ట్‌లు, వర్క్‌షాప్‌లు.",
  ogType: "website",
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: SITE_NAME,
    alternateName: [SITE_SHORT_NAME, SITE_NAME_TE],
    url: DEFAULT_SITE_URL,
    areaServed: ["Telangana", "Andhra Pradesh"],
    knowsLanguage: ["te", "en"],
  },
};

export const ESSAYS_META: PageMeta = {
  path: ROUTES.essays,
  title: withSiteName("వ్యాసాలు"),
  description: "డబ్బు, పెట్టుబడి, ఆస్తి, కెరీర్‌పై ది వెల్త్ క్రియేటర్స్ బృందం రాసే వ్యాసాలు. తెలుగులో, ఇంగ్లీష్ అనువాదంతో.",
  ogDescription: "డబ్బు, పెట్టుబడి, ఆస్తి, కెరీర్‌పై వ్యాసాలు. తెలుగులో, ఇంగ్లీష్ అనువాదంతో.",
  ogType: "website",
};

export const COMPOSER_META: PageMeta = {
  path: ROUTES.composer,
  title: withSiteName("Essay composer"),
  ogType: "website",
  noindex: true,
};

export const NOT_FOUND_META: PageMeta = {
  path: ROUTES.notFound,
  title: withSiteName("Page not found"),
  ogType: "website",
  noindex: true,
};

/** Link previews always use the Telugu title; the browser tab follows the reader's language. */
export function essayMeta(essay: Essay, language: Language = "te"): PageMeta {
  return {
    path: essayPath(essay.slug),
    title: withSiteName(essay.title[language] || essay.title.te),
    ogTitle: essay.title.te,
    description: essay.summary.te,
    ogType: "article",
    publishedTime: essay.date,
  };
}
