import { useEditorState, type Editor } from "@tiptap/react";
import {
  Bold,
  Captions,
  Code,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { PICTURE_TYPES } from "@/utils/shrinkPicture";
import { LinkDialog } from "./LinkDialog";
import { PictureTextDialog } from "./PictureTextDialog";

interface EditorToolbarProps {
  readonly editor: Editor;
  readonly uploading: boolean;
  readonly onPicture: (file: File) => void;
}

const TEXT_STYLES = [
  { value: "0", label: "Normal text" },
  { value: "2", label: "Heading 1" },
  { value: "3", label: "Heading 2" },
  { value: "4", label: "Heading 3" },
] as const;

/** Formats the text of one language. */
export function EditorToolbar({ editor, uploading, onPicture }: EditorToolbarProps) {
  const files = useRef<HTMLInputElement>(null);
  const [dialog, setDialog] = useState<"link" | "picture" | null>(null);
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      heading: String(current.isActive("heading") ? current.getAttributes("heading").level : 0),
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      blockquote: current.isActive("blockquote"),
      codeBlock: current.isActive("codeBlock"),
      link: current.isActive("link"),
      picture: current.isActive("image"),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();
  const closeDialog = () => {
    setDialog(null);
  };

  return (
    <>
      <div
        role="toolbar"
        aria-label="Text formatting"
        className="sticky top-[68px] z-10 flex flex-wrap items-center gap-1 rounded-t-[6px] border border-rule bg-dusk p-1.5"
      >
        <select
          aria-label="Text style"
          value={state.heading}
          onChange={(event) => {
            const level = Number(event.target.value);
            if (level === 0) chain().setParagraph().run();
            else
              chain()
                .setHeading({ level: level as 2 | 3 | 4 })
                .run();
          }}
          className="mr-1 h-10 cursor-pointer rounded-[4px] border border-field-line bg-field px-2.5 font-body text-[0.95rem] text-ivory"
        >
          {TEXT_STYLES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Tool icon={Bold} label="Bold" active={state.bold} onClick={() => chain().toggleBold().run()} />
        <Tool icon={Italic} label="Italic" active={state.italic} onClick={() => chain().toggleItalic().run()} />
        <Tool
          icon={List}
          label="Bulleted list"
          active={state.bulletList}
          onClick={() => chain().toggleBulletList().run()}
        />
        <Tool
          icon={ListOrdered}
          label="Numbered list"
          active={state.orderedList}
          onClick={() => chain().toggleOrderedList().run()}
        />
        <Tool icon={Quote} label="Quote" active={state.blockquote} onClick={() => chain().toggleBlockquote().run()} />
        <Tool icon={Code} label="Code block" active={state.codeBlock} onClick={() => chain().toggleCodeBlock().run()} />
        <Tool icon={Minus} label="Dividing line" onClick={() => chain().setHorizontalRule().run()} />
        <Tool
          icon={Link2}
          label="Link"
          active={state.link}
          onClick={() => {
            setDialog("link");
          }}
        />
        <Tool
          icon={ImagePlus}
          label={uploading ? "Uploading the picture…" : "Add a picture"}
          disabled={uploading}
          onClick={() => files.current?.click()}
        />
        <Tool
          icon={Captions}
          label="Describe the selected picture"
          disabled={!state.picture}
          onClick={() => {
            setDialog("picture");
          }}
        />
        <span className="ml-auto flex gap-1">
          <Tool icon={Undo2} label="Undo" disabled={!state.canUndo} onClick={() => chain().undo().run()} />
          <Tool icon={Redo2} label="Redo" disabled={!state.canRedo} onClick={() => chain().redo().run()} />
        </span>
        <input
          ref={files}
          type="file"
          accept={PICTURE_TYPES.join()}
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) onPicture(file);
          }}
        />
      </div>
      {dialog === "link" ? <LinkDialog editor={editor} onClose={closeDialog} /> : null}
      {dialog === "picture" ? <PictureTextDialog editor={editor} onClose={closeDialog} /> : null}
    </>
  );
}

interface ToolProps {
  readonly icon: LucideIcon;
  readonly label: string;
  /** Left out for a tool that is not switched on and off. */
  readonly active?: boolean;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}

function Tool({ icon: Icon, label, active, disabled = false, onClick }: ToolProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Keeps the selection in the text.
      onMouseDown={(event) => {
        event.preventDefault();
      }}
      onClick={onClick}
      className="grid size-10 cursor-pointer place-items-center rounded-[4px] border-0 bg-transparent text-haze transition-[background,color] duration-180 hover:bg-glow hover:text-ivory disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent aria-pressed:bg-gold aria-pressed:text-ink upto-430:size-9"
    >
      <Icon aria-hidden="true" className="size-[19px]" />
    </button>
  );
}
