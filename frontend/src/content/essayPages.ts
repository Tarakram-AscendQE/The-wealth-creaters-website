/** Copy of the essays page and around each essay. */
import type { Localized } from "@/types/content";

export const ESSAYS_PAGE_INTRO: Localized = {
  te: "డబ్బు, పెట్టుబడి, ఆస్తి, కెరీర్‌పై మా బృందం రాసే వ్యాసాలు. ప్రతి వ్యాసానికి ఇంగ్లీష్ అనువాదం ఉంటుంది. పైన ఉన్న భాష బటన్‌తో మార్చుకోవచ్చు.",
  en: "Essays from our team on money, investing, property and careers. Each one is written in Telugu and carries an English translation. Use the language switch at the top.",
};

export const ESSAYS_NEED_SCRIPT = "ఈ జాబితా చూడటానికి జావాస్క్రిప్ట్ అవసరం. This list needs JavaScript.";

export const ESSAY_LIST = {
  sample: { te: "నమూనా వ్యాసం", en: "Sample essay" },
  empty: { te: "మొదటి వ్యాసం త్వరలో.", en: "The first essay is coming soon." },
  noMatch: { te: "ఇలాంటి వ్యాసం ఏదీ కనిపించలేదు.", en: "No essay matches this." },
  noMatchHelp: {
    te: "వేరే పదంతో వెతకండి, లేదా అన్ని వ్యాసాలు చూడండి.",
    en: "Try another word, or see all the essays.",
  },
  showAll: { te: "అన్ని వ్యాసాలు చూడండి", en: "See all essays" },
} as const satisfies Record<string, Localized>;

export const ESSAY_FILTER = {
  label: { te: "అంశం", en: "Subject" },
  all: { te: "అన్నీ", en: "All" },
} as const satisfies Record<string, Localized>;

export const ESSAY_SEARCH = {
  label: { te: "వ్యాసాల్లో వెతకండి", en: "Search the essays" },
  clear: { te: "వెతికిన పదాన్ని తీసివేయండి", en: "Clear the search" },
} as const satisfies Record<string, Localized>;

export const PAGINATION = {
  label: { te: "వ్యాసాల పేజీలు", en: "Pages of essays" },
  previous: { te: "ముందు పేజీ", en: "Previous page" },
  next: { te: "తర్వాతి పేజీ", en: "Next page" },
} as const satisfies Record<string, Localized>;

export function pageNumber(page: number): Localized {
  return { te: `పేజీ ${page}`, en: `Page ${page}` };
}

/** Read out by screen readers when a subject is chosen. */
export function essayCount(count: number): Localized {
  return { te: `${count} ${count === 1 ? "వ్యాసం" : "వ్యాసాలు"}`, en: `${count} ${count === 1 ? "essay" : "essays"}` };
}

export function readingTime(minutes: number): Localized {
  return { te: `${minutes} ${minutes === 1 ? "నిమిషం" : "నిమిషాల"} పఠనం`, en: `${minutes} min read` };
}

export const ESSAY_PAGE = {
  back: { te: "అన్ని వ్యాసాలు", en: "All essays" },
  sample: {
    te: "నమూనా వ్యాసం. ప్రచురణకు ముందు ఆమోదించండి లేదా తొలగించండి.",
    en: "Sample essay. Approve or remove before going live.",
  },
  copy: { te: "లింక్ కాపీ చేయండి", en: "Copy the link" },
  copied: { te: "లింక్ కాపీ అయింది.", en: "The link is copied." },
  copyFailed: {
    te: "లింక్ కాపీ కాలేదు. పైన ఉన్న చిరునామా నుంచి కాపీ చేసుకోండి.",
    en: "The link could not be copied. Copy it from the address bar.",
  },
  related: { te: "తర్వాత చదవండి", en: "Read next" },
  share: { te: "వాట్సాప్‌లో పంచుకోండి", en: "Share on WhatsApp" },
  disclaimer: {
    te: "ఈ వ్యాసం అవగాహన కోసం మాత్రమే. ఇది పెట్టుబడి, పన్ను లేదా న్యాయ సలహా కాదు.",
    en: "This essay is for awareness only. It is not investment, tax or legal advice.",
  },
} as const satisfies Record<string, Localized>;

export const TRANSLATION_NOTE = {
  translated: "Translated from the Telugu original.",
  pending: "The English translation of this essay is on its way. The Telugu original follows.",
} as const;
