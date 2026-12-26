import type { Localized } from "@/types/content";
import { cn } from "@/utils/cn";
import { Bilingual } from "./Bilingual";

interface SampleTagProps {
  readonly text: Localized;
  /** On the paper surface of an essay. */
  readonly onPaper?: boolean;
  readonly className?: string;
}

/** Marks sample content. Visible only while previewMode is true. */
export function SampleTag({ text, onPaper = false, className }: SampleTagProps) {
  return (
    <span
      className={cn(
        "inline-block preview-only rounded-[3px] border border-dashed px-[9px] py-[3px] text-[0.8rem] leading-[1.4]",
        onPaper ? "border-bronze text-umber" : "border-rule text-sun",
        className,
      )}
    >
      <Bilingual text={text} />
    </span>
  );
}
