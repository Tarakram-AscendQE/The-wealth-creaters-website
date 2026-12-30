import { buttonStyles } from "@/components/common/buttonStyles";

/** How the Telugu text stands to the English one. */
export type TranslationState = "missing" | "automatic" | "outdated";

const NOTES: Readonly<Record<TranslationState, { readonly text: string; readonly action: string }>> = {
  missing: { text: "There is no Telugu yet.", action: "Translate the English" },
  automatic: {
    text: "Translated automatically. Read it through and correct it before you publish: a word can come out wrong.",
    action: "Translate again",
  },
  outdated: { text: "The English has changed since this Telugu was made.", action: "Translate again" },
};

interface TranslationNoteProps {
  readonly state: TranslationState;
  readonly translating: boolean;
  readonly onTranslate: () => void;
}

/** Above the Telugu text: where it comes from, and a way to make it anew. */
export function TranslationNote({ state, translating, onTranslate }: TranslationNoteProps) {
  const { text, action } = NOTES[state];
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
