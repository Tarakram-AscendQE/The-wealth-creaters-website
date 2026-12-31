import type { Localized } from "@/types/content";

/** The site's four subjects, in the order they are shown. Essays are filed under them. */
export const SUBJECT_IDS = ["stock-markets", "personal-finance", "real-estate", "careers"] as const;

export type SubjectId = (typeof SUBJECT_IDS)[number];

export const SUBJECT_NAMES: Readonly<Record<SubjectId, Localized>> = {
  "stock-markets": { te: "స్టాక్ మార్కెట్లు", en: "Stock markets" },
  "personal-finance": { te: "పర్సనల్ ఫైనాన్స్", en: "Personal finance" },
  "real-estate": { te: "రియల్ ఎస్టేట్", en: "Real estate" },
  careers: { te: "కెరీర్స్", en: "Careers" },
};

export function isSubjectId(value: unknown): value is SubjectId {
  return SUBJECT_IDS.some((id) => id === value);
}
