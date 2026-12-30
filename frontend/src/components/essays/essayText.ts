import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";

/** Classes for each part of an essay's text. The page and the studio's editor use the same ones. */
export interface EssayTextStyles {
  readonly paragraph: string;
  readonly heading: string;
  readonly quote: string;
  readonly smallHeading?: string;
  readonly smallestHeading?: string;
  readonly bulletList?: string;
  readonly orderedList?: string;
  readonly codeBlock?: string;
  readonly rule?: string;
  readonly image?: string;
  readonly link?: string;
  readonly code?: string;
}

/** The title of an essay, except its size. */
export const ESSAY_TITLE: Readonly<Record<Language, string>> = {
  te: "font-telugu leading-[1.38] font-bold tracking-normal",
  en: "font-display leading-[1.12] font-semibold tracking-[-0.01em]",
};

/** English is set in the Latin serif, a little larger; Telugu needs more space between lines. */
const PARAGRAPH: Readonly<Record<Language, string>> = {
  te: "text-[1.15rem] leading-[1.95]",
  en: "font-latin text-[1.18rem] leading-[1.7]",
};
const HEADING: Readonly<Record<Language, string>> = {
  te: "font-telugu leading-[1.38] font-bold tracking-normal text-ink",
  en: "font-display leading-[1.12] font-semibold tracking-[-0.01em] text-ink",
};
const QUOTE: Readonly<Record<Language, string>> = {
  te: "[&_p]:font-telugu [&_p]:text-[1.35rem] [&_p]:leading-[1.95] [&_p]:font-bold",
  en: "[&_p]:font-latin [&_p]:text-[1.5rem] [&_p]:leading-[1.3] [&_p]:font-semibold",
};
/** Paragraphs in a list sit closer together than in the text. */
const LIST = "mb-[1.15em] pl-[1.5em] marker:text-umber [&_li]:mb-[.45em] [&_ol]:mb-0 [&_p]:mb-[.3em] [&_ul]:mb-0";

export function essayTextStyles(language: Language): Required<EssayTextStyles> {
  return {
    paragraph: cn("mb-[1.15em]", PARAGRAPH[language]),
    heading: cn("mt-[1.7em] mb-[.55em] text-[1.5rem]", HEADING[language]),
    smallHeading: cn("mt-[1.6em] mb-[.5em] text-[1.27rem]", HEADING[language]),
    smallestHeading: cn("mt-[1.5em] mb-[.45em] text-[1.12rem]", HEADING[language]),
    quote: cn("my-[1.6em] border-l-4 border-bronze py-1 pl-[22px] [&_p]:mb-0 [&_p+p]:mt-[.6em]", QUOTE[language]),
    bulletList: cn("list-disc", LIST, PARAGRAPH[language]),
    orderedList: cn("list-decimal", LIST, PARAGRAPH[language]),
    codeBlock:
      "my-[1.4em] rounded-[4px] border border-ink-rule bg-parchment px-4 py-3.5 font-code text-[0.92rem] leading-[1.6] [overflow-wrap:anywhere] whitespace-pre-wrap text-ink",
    rule: "my-[2.2em] h-0 border-0 border-t border-ink-rule",
    image: "my-[1.6em] h-auto w-full rounded-[4px]",
    link: "font-semibold text-umber underline underline-offset-3",
    code: "rounded-[3px] bg-parchment px-1 py-0.5 font-code text-[0.88em]",
  };
}
