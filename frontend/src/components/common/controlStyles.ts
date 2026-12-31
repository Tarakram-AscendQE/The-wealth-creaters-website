import { cn } from "@/utils/cn";

export const TEXT_BOX = "w-full rounded-[4px] border-[1.5px] border-field-line bg-field px-3.5 py-3 text-ivory";

/** Text boxes, lists and dates in the team's tools, on the night background. */
export const CONTROL = cn(
  TEXT_BOX,
  "font-body text-[1.02rem] leading-[1.6] font-normal focus:border-gold focus:shadow-[0_0_0_3px_rgba(242,185,59,.3)] focus:outline-none aria-[invalid=true]:border-alarm",
);

/** The same on paper. */
export const PAPER_CONTROL =
  "w-full rounded-[7px] border border-slate/60 bg-ivory px-3 py-2.5 font-body text-[0.98rem] leading-[1.5] font-normal text-ink caret-bronze placeholder:text-slate/80 placeholder:opacity-100 focus:border-ink focus:shadow-[0_0_0_3px_rgba(10,20,51,.18)] focus:outline-none aria-[invalid=true]:border-2 aria-[invalid=true]:border-alarm-deep";
