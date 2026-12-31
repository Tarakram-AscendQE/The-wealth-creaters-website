import type { ReactNode } from "react";
import { LANGUAGE_NAMES, otherLanguage } from "@/services/essayLanguages";
import type { Language } from "@/types/content";
import { ConfirmDialog } from "./ConfirmDialog";

/** What the editor asks before it goes on. */
export type EditorQuestion = "leave" | "signOut" | "replace" | "notUpdated" | "wrongLanguage" | "alone";

interface Question {
  readonly title: string;
  readonly text: ReactNode;
  readonly confirm: string;
  readonly cancel: string;
}

function questionOf(question: EditorQuestion, side: Language, saveAnyway: string): Question {
  const here = LANGUAGE_NAMES[side];
  const there = LANGUAGE_NAMES[otherLanguage(side)];
  switch (question) {
    case "leave":
      return {
        title: "Leave without saving?",
        text: "What you changed since you opened this essay will be lost.",
        confirm: "Leave without saving",
        cancel: "Keep writing",
      };
    case "signOut":
      return {
        title: "Sign out without saving?",
        text: "What you changed since you opened this essay will be lost.",
        confirm: "Sign out without saving",
        cancel: "Keep writing",
      };
    case "replace":
      return {
        title: `Replace the ${here} text?`,
        text: `A new translation takes the place of the ${here} title, text and summary, with the corrections in them.`,
        confirm: "Replace it",
        cancel: "Keep it",
      };
    case "notUpdated":
      return {
        title: `Save without updating the ${here}?`,
        text: `Your changes to the ${there} could not be translated. Readers who choose ${here} would not see them.`,
        confirm: saveAnyway,
        cancel: "Not now",
      };
    case "wrongLanguage":
      return {
        title: `The ${here} side is in ${there}`,
        text: `Readers who choose ${here} would see a text in ${there}.`,
        confirm: saveAnyway,
        cancel: `Check the ${here}`,
      };
    case "alone":
      return {
        title: "Publish in Telugu only?",
        text: "The English could not be made. Readers who choose English would see the Telugu text, with a line that says the translation is on its way.",
        confirm: "Publish in Telugu only",
        cancel: "Not now",
      };
  }
}

interface EditorDialogProps {
  readonly question: EditorQuestion;
  /** The language that is open. */
  readonly side: Language;
  readonly saveAnyway: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export function EditorDialog({ question, side, saveAnyway, onConfirm, onCancel }: EditorDialogProps) {
  const { title, text, confirm, cancel } = questionOf(question, side, saveAnyway);
  return (
    <ConfirmDialog title={title} confirm={confirm} cancel={cancel} onConfirm={onConfirm} onCancel={onCancel}>
      <p>{text}</p>
    </ConfirmDialog>
  );
}
