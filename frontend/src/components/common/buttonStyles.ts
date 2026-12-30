import { cn } from "@/utils/cn";

export type ButtonVariant = "solid" | "outline" | "paper" | "danger";
export type ButtonSize = "default" | "compact" | "submit" | "launch";

const BASE =
  "inline-flex cursor-pointer items-center gap-2.5 rounded-[4px] border-[1.5px] font-body leading-[1.3] font-semibold no-underline transition-[background,color] duration-180 focus-visible:rounded-[3px]";

const VARIANTS: Readonly<Record<ButtonVariant, string>> = {
  solid: "border-gold bg-gold text-ink hover:bg-sun",
  outline: "border-gold bg-transparent text-ivory hover:bg-glow",
  /** On the paper surface of an essay. */
  paper: "border-bronze bg-transparent text-ink hover:bg-parchment",
  /** Deletes something. */
  danger: "border-alarm bg-transparent text-alarm-soft hover:bg-alarm-deep",
};

const SIZES: Readonly<Record<ButtonSize, string>> = {
  default: "px-[22px] py-[13px] text-[1rem]",
  /** In the studio, where many buttons sit together. */
  compact: "min-h-11 justify-center px-4 py-2 text-[0.95rem] disabled:cursor-default disabled:opacity-55 upto-430:px-3",
  submit: "w-full justify-center p-[15px] text-[1.05rem]",
  launch: "px-[30px] py-[15px] text-[1.1rem] short:px-5 short:py-[9px] short:text-[1rem]",
};

/** The look of a button, for links and buttons alike. */
export function buttonStyles(
  variant: ButtonVariant = "outline",
  size: ButtonSize = "default",
  className?: string,
): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}
