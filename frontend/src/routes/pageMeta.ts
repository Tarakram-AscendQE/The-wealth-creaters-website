/** Title, description, and link-preview details for every page. */
import { essayPath, ROUTES } from "@/constants/routes";
import { DEFAULT_SITE_URL, SITE_NAME, SITE_NAME_TE, SITE_SHORT_NAME } from "@/constants/site";
import { PAGE_NAMES } from "@/content/site";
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

export const START_META: PageMeta = {
  path: ROUTES.start,
  title: withSiteName(PAGE_NAMES.start.te),
  description: "మొదటి జీతం, గృహ రుణం, భూమి కొనుగోలు, రిటైర్మెంట్: మీ పరిస్థితికి ముందు తెలుసుకోవాల్సినవి, తరచూ వినే పదాల అర్థాలు, నెలవారీ పొదుపు లెక్క.",
  ogType: "website",
};

export const SUBJECTS_META: PageMeta = {
  path: ROUTES.subjects,
  title: withSiteName(PAGE_NAMES.subjects.te),
  description: "స్టాక్ మార్కెట్లు, పర్సనల్ ఫైనాన్స్, రియల్ ఎస్టేట్, కెరీర్స్: ప్రతి రంగంలో నేర్చుకోవాల్సిన విషయాలు, నిర్ణయం ముందు అడగాల్సిన ప్రశ్నలు.",
  ogType: "website",
};

export const SHOWS_META: PageMeta = {
  path: ROUTES.shows,
  title: withSiteName(PAGE_NAMES.shows.te),
  description: "ఇంటర్వ్యూలు, పాడ్‌కాస్ట్‌లు, లైవ్ కామెంటరీ, కథలు. వారపు కార్యక్రమ పట్టిక, మీ ప్రశ్న ఏ కార్యక్రమంలోకి వస్తుందో చూడండి.",
  ogType: "website",
};

export const PLEDGE_META: PageMeta = {
  path: ROUTES.pledge,
  title: withSiteName(PAGE_NAMES.pledge.te),
  description: "ది వెల్త్ క్రియేటర్స్ రాసి ఇచ్చిన ఎనిమిది మాటలు, ఆఫర్ మోసమో కాదో ఒక్క నిమిషంలో చూసే జాబితా, డబ్బు పోతే చేయాల్సినవి.",
  ogType: "website",
};

export const EVENTS_META: PageMeta = {
  path: ROUTES.events,
  title: withSiteName(PAGE_NAMES.events.te),
  description:
    "తెలంగాణ, ఆంధ్రప్రదేశ్ నగరాల్లో ఇన్వెస్టర్ అవగాహన వర్క్‌షాప్‌లు, ఇల్లు కొనేవారి సెమినార్లు, కెరీర్ సదస్సులు, జాబ్ డ్రైవ్‌లు. మీ ఆసక్తిని నమోదు చేయండి.",
  ogType: "website",
};

export const ESSAYS_META: PageMeta = {
  path: ROUTES.essays,
  title: withSiteName(PAGE_NAMES.essays.te),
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

export const STUDIO_META: PageMeta = {
  path: ROUTES.studio,
  title: withSiteName("Studio"),
  ogType: "website",
  noindex: true,
};

export const NOT_FOUND_META: PageMeta = {
  path: ROUTES.notFound,
  title: withSiteName("Page not found"),
  ogType: "website",
  noindex: true,
};

/** Pages for visitors, in menu order: every one of them is in the sitemap. */
export const PUBLIC_PAGES: readonly PageMeta[] = [
  HOME_META,
  START_META,
  SUBJECTS_META,
  SHOWS_META,
  ESSAYS_META,
  PLEDGE_META,
  EVENTS_META,
];

/** Link previews always use the Telugu title; the browser tab follows the reader's language. */
export function essayMeta(essay: Essay, language: Language = "te"): PageMeta {
  return {
    path: essayPath(essay.slug),
    title: withSiteName(essay.title[language] || essay.title.te),
    ogTitle: essay.title.te,
    description: essay.summary.te,
    ogType: "article",
    publishedTime: essay.date,
    ...(essay.cover ? { image: essay.cover } : {}),
  };
}
