import type { Editor } from "@tiptap/react";
import { useState } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { CONTROL } from "@/components/common/controlStyles";
import { Field } from "@/components/common/Field";
import { validity } from "@/components/common/fieldState";
import { linkAddress } from "@/utils/essayDocument";
import { DialogActions, StudioDialog } from "./StudioDialog";

interface LinkDialogProps {
  readonly editor: Editor;
  readonly onClose: () => void;
}

/** The link under the cursor, or else the selected words. */
function startingPoint(editor: Editor) {
  const existing = editor.isActive("link");
  if (existing) editor.commands.extendMarkRange("link");
  const { from, to } = editor.state.selection;
  const href: unknown = editor.getAttributes("link").href;
  return {
    existing,
    range: { from, to },
    text: editor.state.doc.textBetween(from, to, " "),
    address: existing && typeof href === "string" ? href : "",
  };
}

/** Adds, changes or removes a link. */
export function LinkDialog({ editor, onClose }: LinkDialogProps) {
  const [{ existing, range, ...start }] = useState(() => startingPoint(editor));
  const [text, setText] = useState(start.text);
  const [address, setAddress] = useState(start.address);
  const [checked, setChecked] = useState(false);
  const href = linkAddress(address);
  const textError = checked && !text.trim() ? "Write the words that readers will press." : undefined;
  const addressError = checked && !href ? "Write a web address, such as sebi.gov.in." : undefined;

  const apply = () => {
    setChecked(true);
    if (!text.trim() || !href) return;
    const chain = editor.chain().focus().setTextSelection(range);
    // The same words keep their other formatting.
    if (text === start.text) chain.setLink({ href }).setTextSelection(range.to).unsetMark("link").run();
    else {
      chain
        .insertContent({ type: "text", text: text.trim(), marks: [{ type: "link", attrs: { href } }] })
        .unsetMark("link")
        .run();
    }
    onClose();
  };

  return (
    <StudioDialog title={existing ? "Change the link" : "Add a link"} onClose={onClose}>
      <form
        noValidate
        className="mt-4 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          apply();
        }}
      >
        <Field id="link-text" label="Text" error={textError}>
          <input
            id="link-text"
            className={CONTROL}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
            }}
            {...validity("link-text", textError)}
          />
        </Field>
        <Field id="link-address" label="Link address" error={addressError}>
          <input
            id="link-address"
            className={CONTROL}
            type="url"
            placeholder="https://"
            value={address}
            onChange={(event) => {
              setAddress(event.target.value);
            }}
            {...validity("link-address", addressError)}
          />
        </Field>
        <DialogActions>
          {existing ? (
            <button
              type="button"
              className={buttonStyles("danger", "compact", "mr-auto")}
              onClick={() => {
                editor.chain().focus().setTextSelection(range).unsetLink().run();
                onClose();
              }}
            >
              Remove
            </button>
          ) : null}
          <button type="button" className={buttonStyles("outline", "compact")} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={buttonStyles("solid", "compact")}>
            {existing ? "Change the link" : "Add the link"}
          </button>
        </DialogActions>
      </form>
    </StudioDialog>
  );
}
