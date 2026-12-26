import type { TitledText } from "@/types/content";
import { cn } from "@/utils/cn";
import { Bilingual, BilingualParagraph } from "./Bilingual";

interface StepsProps {
  readonly steps: readonly TitledText[];
  readonly className?: string;
}

/** Things that happen, or have to be done, in this order. */
export function Steps({ steps, className }: StepsProps) {
  return (
    <ol className={cn("border-t border-rule [counter-reset:step]", className)}>
      {steps.map(({ title, text }) => (
        <li
          key={title.en}
          className="grid grid-cols-[44px_1fr] items-baseline border-b border-rule py-[18px] [counter-increment:step] before:font-latin before:text-[1.7rem] before:leading-[1.2] before:font-semibold before:text-gold before:content-[counter(step)]"
        >
          <div>
            <h3 className="text-[1.22rem]">
              <Bilingual text={title} />
            </h3>
            <BilingualParagraph text={text} className="mt-1 max-w-[62ch] text-mist" />
          </div>
        </li>
      ))}
    </ol>
  );
}
