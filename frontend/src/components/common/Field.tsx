import type { ReactNode } from "react";
import { errorId } from "./fieldState";

interface FieldProps {
  /** Id of the control inside. */
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  /** What is wrong with the value. Give the control the attributes from `validity` too. */
  readonly error?: string | undefined;
  readonly className?: string;
  readonly children: ReactNode;
}

/** A label and its control in the team's tools. */
export function Field({ id, label, hint, error, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[0.95rem] font-semibold">
        {hint ? `${label} ` : label}
        {hint ? <small className="font-normal text-mist">{hint}</small> : null}
      </label>
      {children}
      {error ? (
        <p id={errorId(id)} className="mt-1.5 text-[0.92rem] text-alarm-soft">
          {error}
        </p>
      ) : null}
    </div>
  );
}
