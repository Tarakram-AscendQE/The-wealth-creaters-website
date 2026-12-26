/** Copy of the two pages the original site did not have: an unknown address, and a page that failed. */
import type { Localized } from "@/types/content";

export interface MessageCopy {
  readonly title: Localized;
  readonly text: Localized;
}

export const NOT_FOUND: MessageCopy = {
  title: { te: "ఈ పేజీ కనబడలేదు.", en: "This page was not found." },
  text: {
    te: "చిరునామా సరిచూసుకోండి, లేదా హోమ్ పేజీ నుంచి మొదలుపెట్టండి.",
    en: "Check the address, or start from the home page.",
  },
};

export const PAGE_FAILED: MessageCopy = {
  title: { te: "ఈ పేజీ చూపించడం కుదరలేదు.", en: "This page could not be shown." },
  text: {
    te: "కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.",
    en: "Please try again in a little while.",
  },
};

export const GO_HOME: Localized = { te: "హోమ్ పేజీకి వెళ్లండి", en: "Go to the home page" };
