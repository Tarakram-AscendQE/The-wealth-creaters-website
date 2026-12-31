import type { Language } from "@/types/content";

/** Cards side by side: three on a computer, two on a tablet, one on a phone. */
export const CARD_GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-[22px]";

/** An essay as a card, on the paper surface. Its cover is measured by the width of the card. */
export const CARD = "@container flex flex-col overflow-hidden rounded-[10px] border border-ink-rule bg-ivory";

export const CARD_TITLE: Readonly<Record<Language, string>> = {
  te: "font-telugu text-[1.2rem] leading-[1.5] font-bold tracking-normal",
  en: "font-latin text-[1.4rem] leading-[1.22] font-semibold tracking-[-0.01em]",
};
