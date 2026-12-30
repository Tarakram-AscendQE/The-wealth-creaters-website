import { useEffect, useId, useRef, type ReactNode } from "react";

interface StudioDialogProps {
  readonly title: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

/** A dialog that is open for as long as it is rendered. Escape closes it. */
export function StudioDialog({ title, onClose, children }: StudioDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={heading}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(460px,100%-32px)] rounded-[6px] border border-rule bg-dusk p-6 text-ivory [color-scheme:dark] shadow-[0_18px_60px_rgba(0,0,0,.55)] [--tone-focus:var(--color-sun)] backdrop:bg-[rgba(3,8,26,.72)]"
    >
      <h2 id={heading} className="font-latin text-[1.45rem]">
        {title}
      </h2>
      {children}
    </dialog>
  );
}

export function DialogActions({ children }: { readonly children: ReactNode }) {
  return <div className="mt-6 flex flex-wrap justify-end gap-3">{children}</div>;
}
