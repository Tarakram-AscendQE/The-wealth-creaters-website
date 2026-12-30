import { EditorContent, type Editor } from "@tiptap/react";
import type { SyntheticEvent } from "react";
import { FieldError } from "@/components/common/Field";
import { validity } from "@/components/common/fieldState";
import { ESSAY_TITLE } from "@/components/essays/essayText";
import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";
import { PICTURE_TYPES } from "@/utils/shrinkPicture";

const TITLE_MAX = 255;
const TITLE_PLACEHOLDER: Readonly<Record<Language, string>> = { te: "వ్యాసం శీర్షిక", en: "Essay title" };

interface EssayWritingProps {
  readonly language: Language;
  readonly title: string;
  readonly onTitle: (title: string) => void;
  readonly editor: Editor;
  readonly problems: { readonly title?: string; readonly text?: string };
  readonly uploading: boolean;
  /** A picture that was pasted or dropped on the text. */
  readonly onPicture: (file: File) => void;
}

/** The title and the text in one language, written straight on the page as readers will see them. */
export function EssayWriting({ language, title, onTitle, editor, problems, uploading, onPicture }: EssayWritingProps) {
  const where = language === "te" ? "Telugu" : "English";
  const id = `title-${language}`;

  /** Without this, the browser would leave the studio to show the picture. */
  const takePicture = (event: SyntheticEvent, data: DataTransfer) => {
    // Text copied from Word brings a picture of itself along.
    if (data.types.includes("text/plain")) return;
    const file = [...data.files].find(({ type }) => PICTURE_TYPES.some((known) => known === type));
    if (!file && data.files.length === 0) return;
    event.preventDefault();
    event.stopPropagation();
    if (file && !uploading) onPicture(file);
  };

  return (
    <div data-lang={language}>
      {/* The hidden copy of the title gives the box its height, so that a long title is never cut off.
          The space above and below is for letters that are taller than the line. */}
      <div
        className={cn(
          "-my-[.2em] grid text-[clamp(1.95rem,4.6vw,2.6rem)] *:py-[.2em] *:[grid-area:1/1]",
          ESSAY_TITLE[language],
        )}
      >
        <span aria-hidden="true" className="invisible [overflow-wrap:anywhere] whitespace-pre-wrap">
          {title || TITLE_PLACEHOLDER[language]}{" "}
        </span>
        <textarea
          id={id}
          lang={language}
          rows={1}
          aria-label={`Title in ${where}`}
          placeholder={TITLE_PLACEHOLDER[language]}
          maxLength={TITLE_MAX}
          value={title}
          onChange={(event) => {
            onTitle(event.target.value.replace(/\s*\n\s*/g, " "));
          }}
          onKeyDown={(event) => {
            // While a Telugu word is still being put together, Enter belongs to the keyboard.
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            // The command alone moves the cursor a moment later, and the next letter would end up in the title.
            editor.view.focus();
            editor.commands.focus("start");
          }}
          className="m-0 w-full resize-none overflow-hidden border-0 bg-transparent px-0 tracking-[inherit] [overflow-wrap:anywhere] text-ink caret-bronze outline-none [font:inherit] placeholder:text-slate/80 placeholder:opacity-100"
          {...validity(id, problems.title)}
        />
      </div>
      <FieldError id={id} message={problems.title} tone="paper" />
      <FieldError id={`text-${language}`} message={problems.text} tone="paper" />
      <EditorContent
        editor={editor}
        onPasteCapture={(event) => {
          takePicture(event, event.clipboardData);
        }}
        onDropCapture={(event) => {
          takePicture(event, event.dataTransfer);
        }}
        className={cn(
          "mt-6 caret-bronze [&_.ProseMirror>:first-child]:mt-0",
          "[&_.ProseMirror-selectednode]:outline-3 [&_.ProseMirror-selectednode]:outline-offset-2 [&_.ProseMirror-selectednode]:outline-bronze",
          "[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-slate/80 [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
        )}
      />
    </div>
  );
}
