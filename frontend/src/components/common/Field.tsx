import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { errorId } from "./fieldState";

/** What the control lies on: the night background, or the paper of an essay. */
type Tone = "night" | "paper";

interface FieldProps {
  /** Id of the control inside. */
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  /** What is wrong with the value. Give the control the attributes from `validity` too. */
  readonly error?: string | undefined;
  readonly tone?: Tone;
  readonly className?: string;
  readonly children: ReactNode;
}

/** A label and its control in the team's tools. */
export function Field({ id, label, hint, error, tone = "night", className, children }: FieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={cn("mb-1.5 block text-[0.95rem] font-semibold", tone === "paper" && "leading-[1.45]")}
      >
        {hint ? `${label} ` : label}
        {hint ? (
          <small className={cn("font-normal", tone === "night" ? "text-mist" : "text-slate")}>{hint}</small>
        ) : null}
      </label>
      {children}
      <FieldError id={id} message={error} tone={tone} />
    </div>
  );
}

const ERROR: Readonly<Record<Tone, string>> = {
  night: "text-alarm-soft",
  // The site's reds are made for a dark background, so on paper the message brings its own.
  paper: "w-fit rounded-[4px] bg-alarm-deep px-2.5 pt-1.5 pb-0.5 leading-[1.45] text-alarm-soft",
};

interface FieldErrorProps {
  readonly id: string;
  readonly message: string | undefined;
  readonly tone: Tone;
}

/** What is wrong with a control, under it. */
export function FieldError({ id, message, tone }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p id={errorId(id)} className={cn("mt-1.5 text-[0.92rem]", ERROR[tone])}>
      {message}
    </p>
  );
}
