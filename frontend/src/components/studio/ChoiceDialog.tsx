import { buttonStyles } from "@/components/common/buttonStyles";
import { LANGUAGE_NAMES, otherLanguage } from "@/services/essayLanguages";
import type { Language } from "@/types/content";
import { DialogActions, StudioDialog } from "./StudioDialog";

/** What the editor asks when there is more than one way to go on. */
export type EditorChoice = "bothChanged" | "unmatched";

/** The language that is right, a new translation of the whole text, or both texts as they are. */
export type ChoiceAnswer = Language | "whole" | "keep";

interface Choice {
  readonly answer: ChoiceAnswer;
  readonly label: string;
  readonly text: string;
}

const goBy = (language: Language): Choice => {
  const other = LANGUAGE_NAMES[otherLanguage(language)];
  return {
    answer: language,
    label: `Use the ${LANGUAGE_NAMES[language]}`,
    text: `The ${other} is updated from it. What you changed in the ${other} is replaced.`,
  };
};

function choicesOf(
  choice: EditorChoice,
  side: Language,
): { readonly title: string; readonly text: string; readonly choices: readonly Choice[] } {
  const here = LANGUAGE_NAMES[side];
  const there = LANGUAGE_NAMES[otherLanguage(side)];
  switch (choice) {
    case "bothChanged":
      return {
        title: "Which text is right?",
        text: "You changed both the English and the Telugu, so the two may now say different things.",
        choices: [
          goBy("en"),
          goBy("te"),
          { answer: "keep", label: "Keep both", text: "Each is saved just as you wrote it." },
        ],
      };
    case "unmatched":
      return {
        title: `Translate all of the ${here} again?`,
        text: `The paragraphs of the ${here} and the ${there} do not match, so your changes cannot be put in on their own.`,
        choices: [
          {
            answer: "whole",
            label: "Translate it all again",
            text: `A new translation takes the place of the ${here} title, text and summary, with the corrections in them.`,
          },
          {
            answer: "keep",
            label: `Leave the ${here} as it is`,
            text: `The essay is saved. Readers who choose ${here} do not see your changes to the ${there}.`,
          },
        ],
      };
  }
}

interface ChoiceDialogProps {
  readonly choice: EditorChoice;
  /** The language that is open. */
  readonly side: Language;
  readonly onChoose: (answer: ChoiceAnswer) => void;
  readonly onCancel: () => void;
}

export function ChoiceDialog({ choice, side, onChoose, onCancel }: ChoiceDialogProps) {
  const { title, text, choices } = choicesOf(choice, side);
  return (
    <StudioDialog title={title} onClose={onCancel}>
      <p className="mt-2 text-haze">{text}</p>
      <div className="mt-5 grid gap-2.5">
        {choices.map(({ answer, label, text: result }) => (
          <button
            key={answer}
            type="button"
            className="cursor-pointer rounded-[4px] border-[1.5px] border-gold bg-transparent px-4 py-3 text-left font-body text-ivory transition-[background] duration-180 hover:bg-glow"
            onClick={() => {
              onChoose(answer);
            }}
          >
            <span className="block text-[1rem] leading-[1.4] font-semibold">{label}</span>
            <span className="mt-0.5 block text-[0.9rem] leading-[1.45] text-haze">{result}</span>
          </button>
        ))}
      </div>
      <DialogActions>
        <button type="button" className={buttonStyles("outline", "compact")} onClick={onCancel}>
          Keep writing
        </button>
      </DialogActions>
    </StudioDialog>
  );
}
