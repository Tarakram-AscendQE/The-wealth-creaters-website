import type { ReactNode } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { DialogActions, StudioDialog } from "./StudioDialog";

interface ConfirmDialogProps {
  readonly title: string;
  readonly confirm: string;
  readonly cancel: string;
  readonly busy?: boolean;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly children: ReactNode;
}

/** Asks before something that cannot be undone. */
export function ConfirmDialog({
  title,
  confirm,
  cancel,
  busy = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  const close = () => {
    if (!busy) onCancel();
  };
  return (
    <StudioDialog title={title} onClose={close}>
      <div className="mt-2 text-haze">{children}</div>
      <DialogActions>
        <button type="button" className={buttonStyles("outline", "compact")} disabled={busy} onClick={close}>
          {cancel}
        </button>
        <button
          type="button"
          className={buttonStyles("danger", "compact")}
          disabled={busy}
          aria-busy={busy}
          onClick={onConfirm}
        >
          {confirm}
        </button>
      </DialogActions>
    </StudioDialog>
  );
}
