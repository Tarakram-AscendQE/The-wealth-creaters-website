/** Copy of the header, menu, footer, and preview ribbon. */
import { ROUTES } from "@/constants/routes";
import type { Localized } from "@/types/content";

export const PAGE_NAMES = {
  start: { te: "ఎక్కడ మొదలుపెట్టాలి", en: "Start here" },
  subjects: { te: "రంగాలు", en: "Subjects" },
  shows: { te: "కార్యక్రమాలు", en: "Shows" },
  essays: { te: "వ్యాసాలు", en: "Essays" },
  pledge: { te: "మా మాట", en: "Our word" },
  events: { te: "ఈవెంట్లు", en: "Events" },
} as const satisfies Record<string, Localized>;

/** The menu: in the header, and behind the Menu button on phones and tablets. */
export const NAVIGATION: readonly { readonly label: Localized; readonly href: string }[] = [
  { label: PAGE_NAMES.start, href: ROUTES.start },
  { label: PAGE_NAMES.subjects, href: ROUTES.subjects },
  { label: PAGE_NAMES.shows, href: ROUTES.shows },
  { label: PAGE_NAMES.essays, href: ROUTES.essays },
  { label: PAGE_NAMES.pledge, href: ROUTES.pledge },
  { label: PAGE_NAMES.events, href: ROUTES.events },
];

export const MENU_LABEL: Localized = { te: "మెనూ", en: "Menu" };

export const HEADER_SUBSCRIBE: Localized = { te: "సబ్‌స్క్రైబ్ చేయండి", en: "Subscribe" };

export const PREVIEW_RIBBON = {
  notice: {
    te: "ప్రివ్యూ: ఛానెల్ లింకులు, ఈవెంట్ తేదీలు, సంప్రదింపు వివరాలు ఇంకా చేర్చాలి. గుర్తు ఉన్న చోట్ల నమూనా సమాచారం ఉంది.",
    en: "Preview build: channel links, event dates and contact details are still to be added. Marked items are samples.",
  },
  launchFilm: { te: "ప్రారంభోత్సవ వీడియో:", en: "Launch film:" },
} as const satisfies Record<string, Localized>;

export const CONTACT_PLACEHOLDER = {
  footer: {
    te: "ఫోన్, ఈమెయిల్, కార్యాలయ చిరునామా ఇక్కడ చేరుతాయి.",
    en: "Phone, email and office address go here.",
  },
  partners: {
    te: "సంప్రదింపు వివరాలు త్వరలో ఇక్కడ చేరుతాయి.",
    en: "Contact details will be added here.",
  },
} as const satisfies Record<string, Localized>;

export const WATCH_LAUNCH_FILM: Localized = { te: "ప్రారంభోత్సవ వీడియో చూడండి", en: "Watch the launch film" };

export const LEGAL_NOTE: readonly Localized[] = [
  {
    te: "ది వెల్త్ క్రియేటర్స్ ఒక మీడియా, విద్యా వేదిక. మా సంస్థ SEBI రిజిస్టర్డ్ ఇన్వెస్ట్‌మెంట్ అడ్వైజర్ లేదా రీసెర్చ్ అనలిస్ట్ కాదు. ఇక్కడి కంటెంట్ అవగాహన కోసం మాత్రమే. ఇది పెట్టుబడి, పన్ను లేదా న్యాయ సలహా కాదు.",
    en: "The Wealth Creaters is a media and education platform. We are not a SEBI-registered investment adviser or research analyst. Content here is for awareness only. It is not investment, tax or legal advice.",
  },
  {
    te: "సెక్యూరిటీస్ మార్కెట్‌లో పెట్టుబడులు మార్కెట్ రిస్క్‌లకు లోబడి ఉంటాయి. గత ఫలితాలు భవిష్యత్తుకు హామీ కావు. నిర్ణయం తీసుకునే ముందు రిజిస్టర్డ్ నిపుణులను సంప్రదించండి. ఆస్తి కొనే ముందు RERA రిజిస్ట్రేషన్, హక్కు పత్రాలను స్వయంగా సరిచూసుకోండి.",
    en: "Investments in the securities market are subject to market risks. Past performance does not guarantee future results. Consult a registered professional before you decide. Verify RERA registration and title documents yourself before buying property.",
  },
];
