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
        className="sticky top-[80px] z-10 flex flex-wrap items-center gap-0.5 rounded-[10px] border border-ink-rule bg-ivory p-[5px] shadow-[0_10px_24px_-14px_rgba(10,20,51,.4)] upto-430:top-[72px]"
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
          className="h-9 cursor-pointer rounded-[7px] border-0 bg-parchment px-2 pt-[3px] font-body text-[0.95rem] font-semibold text-ink"
        >
          {TEXT_STYLES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Divider />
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
        <Divider />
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
        {state.picture ? (
          <Tool
            icon={Captions}
            label="Describe the selected picture"
            onClick={() => {
              setDialog("picture");
            }}
          />
        ) : null}
        <span className="ml-auto flex gap-0.5">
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

function Divider() {
  return <span aria-hidden="true" className="mx-1.5 h-[22px] w-px bg-ink-rule upto-430:hidden" />;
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
      className="grid size-9 cursor-pointer place-items-center rounded-[7px] border-0 bg-transparent text-ink transition-[background] duration-180 hover:bg-parchment disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent aria-pressed:bg-gold"
    >
      <Icon aria-hidden="true" className="size-[18px]" />
    </button>
  );
}
