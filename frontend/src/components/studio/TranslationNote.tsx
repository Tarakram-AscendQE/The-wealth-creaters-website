import { buttonStyles } from "@/components/common/buttonStyles";
import { LANGUAGE_NAMES, otherLanguage } from "@/services/essayLanguages";
import type { Language } from "@/types/content";

/** How the text on one side stands to the text in the other language. */
export type TranslationState = "missing" | "misplaced" | "wrongLanguage" | "automatic" | "outdated";

function noteOf(state: TranslationState, side: Language): { readonly text: string; readonly action: string } {
  const here = LANGUAGE_NAMES[side];
  const there = LANGUAGE_NAMES[otherLanguage(side)];
  switch (state) {
    case "missing":
      return { text: `There is no ${here} yet.`, action: `Translate the ${there}` };
    case "misplaced":
      return { text: `This text is in ${there}, not in ${here}.`, action: `Move it, and make the ${here}` };
    case "wrongLanguage":
      return { text: `This text is in ${there}, not in ${here}.`, action: `Translate the ${there}` };
    case "automatic":
      return {
        text: "Translated automatically. Read it through and correct it before you publish: a word can come out wrong.",
        action: "Translate again",
      };
    case "outdated":
      return { text: `The ${there} has changed since this ${here} was made.`, action: "Translate again" };
  }
}

interface TranslationNoteProps {
  readonly state: TranslationState;
  /** The language of the text under the note. */
  readonly side: Language;
  readonly translating: boolean;
  readonly onTranslate: () => void;
}

/** Above the text of one language: where it comes from, and a way to make it from the other one. */
export function TranslationNote({ state, side, translating, onTranslate }: TranslationNoteProps) {
  const { text, action } = noteOf(state, side);
  return (
    <div className="mb-[25px] flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-[10px] bg-parchment px-4 py-3">
      <p className="min-w-0 flex-[1_1_260px] text-[0.95rem] leading-[1.5]">{text}</p>
      <button
        type="button"
        className={buttonStyles("paper", "compact")}
        disabled={translating}
        aria-busy={translating}
        onClick={onTranslate}
      >
        {translating ? "Translating…" : action}
      </button>
    </div>
  );
}
