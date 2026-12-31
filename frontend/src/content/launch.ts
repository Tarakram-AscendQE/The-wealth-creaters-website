/** The words of the countdown and launch film. */
import type { LaunchStyle } from "@/types/config";
import type { Localized } from "@/types/content";
import type { TimeLeft } from "@/utils/launch";
import { SUBJECTS } from "./subjects/subjects";

/** The four services, in the order of the mark's bars. */
export const SERVICES: readonly Localized[] = SUBJECTS.subjects.map(({ name }) => name);

interface OpeningCopy {
  readonly name: Localized;
  readonly start: Localized;
  readonly title: Localized;
  readonly line: Localized;
}

export const OPENINGS: Readonly<Record<LaunchStyle, OpeningCopy>> = {
  lamp: {
    name: { te: "దీపం", en: "Lamp" },
    start: { te: "దీపాలు వెలిగించండి", en: "Light the lamps" },
    title: { te: "నాలుగు దీపాలు. నాలుగు రంగాలు.", en: "Four lamps. Four subjects." },
    line: { te: "వెలిగించి ప్రారంభించండి.", en: "Light them to begin." },
  },
  bell: {
    name: { te: "గంట", en: "Bell" },
    start: { te: "గంట మోగించండి", en: "Ring the bell" },
    title: { te: "ప్రారంభ గంట.", en: "The opening bell." },
    line: {
      te: "నాలుగు సార్లు మోగుతుంది, నాలుగు రంగాల కోసం.",
      en: "It rings four times, once for each subject.",
    },
  },
  sunrise: {
    name: { te: "సూర్యోదయం", en: "Sunrise" },
    start: { te: "ప్రారంభించండి", en: "Begin" },
    title: { te: "కొత్త ఉదయం.", en: "A new morning." },
    line: { te: "సంపద సృష్టికి తొలి అడుగు.", en: "The first step in creating wealth." },
  },
};

export const OPENING_STYLE_LABEL: Localized = { te: "ప్రారంభ శైలి", en: "Opening style" };
export const SKIP_LABEL: Localized = { te: "నేరుగా వెబ్‌సైట్‌కు", en: "Skip to the website" };

export function launchingOn(date: Localized): Localized {
  return { te: `${date.te}న ప్రారంభం`, en: `Launching ${date.en}` };
}

export const TIME_UNITS: readonly { readonly unit: keyof TimeLeft; readonly label: Localized }[] = [
  { unit: "days", label: { te: "రోజులు", en: "days" } },
  { unit: "hours", label: { te: "గంటలు", en: "hours" } },
  { unit: "minutes", label: { te: "నిమిషాలు", en: "minutes" } },
  { unit: "seconds", label: { te: "సెకన్లు", en: "seconds" } },
];
