import { cn } from "@/utils/cn";

export const TEXT_BOX = "w-full rounded-[4px] border-[1.5px] border-field-line bg-field px-3.5 py-3 text-ivory";

/** Text boxes, lists and dates in the team's tools. */
export const CONTROL = cn(
  TEXT_BOX,
  "font-body text-[1.02rem] leading-[1.6] font-normal focus:border-gold focus:shadow-[0_0_0_3px_rgba(242,185,59,.3)] focus:outline-none aria-[invalid=true]:border-alarm",
);
