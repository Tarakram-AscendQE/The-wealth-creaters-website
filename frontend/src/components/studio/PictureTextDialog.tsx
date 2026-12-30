import type { Editor } from "@tiptap/react";
import { useState } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { CONTROL } from "@/components/common/controlStyles";
import { Field } from "@/components/common/Field";
import { DialogActions, StudioDialog } from "./StudioDialog";

interface PictureTextDialogProps {
  readonly editor: Editor;
  readonly onClose: () => void;
}

/** The words that stand for a picture when it cannot be seen. */
export function PictureTextDialog({ editor, onClose }: PictureTextDialogProps) {
  const [text, setText] = useState(() => {
    const alt: unknown = editor.getAttributes("image").alt;
    return typeof alt === "string" ? alt : "";
  });
  return (
    <StudioDialog title="Describe the picture" onClose={onClose}>
      <p className="mt-2 text-haze">
        Screen readers say this to people who cannot see the picture. It also shows if the picture does not load.
      </p>
      <form
        className="mt-4 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          editor.chain().focus().updateAttributes("image", { alt: text.trim() }).run();
          onClose();
        }}
      >
        <Field id="picture-text" label="Description">
          <input
            id="picture-text"
            className={CONTROL}
            maxLength={300}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
            }}
          />
        </Field>
        <DialogActions>
          <button type="button" className={buttonStyles("outline", "compact")} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={buttonStyles("solid", "compact")}>
            Save the description
          </button>
        </DialogActions>
      </form>
    </StudioDialog>
  );
}
