import { useId } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { SUBJECT_NAMES, type SubjectId } from "@/constants/subjects";
import { ESSAY_FILTER, essayCount } from "@/content/essayPages";

interface EssayFilterProps {
  readonly subjects: readonly SubjectId[];
  /** Null shows every essay. */
  readonly selected: SubjectId | null;
  /** How many essays the current choice shows. */
  readonly count: number;
  readonly onChoose: (subject: SubjectId | null) => void;
}

/** Shows the essays of one subject. */
export function EssayFilter({ subjects, selected, count, onChoose }: EssayFilterProps) {
  const label = useId();
  return (
    <div role="group" aria-labelledby={label} className="mt-[18px] flex flex-wrap items-center gap-2">
      <span id={label} className="mr-1.5 text-[0.95rem] text-mist upto-700:w-full">
        <Bilingual text={ESSAY_FILTER.label} />
      </span>
      {[null, ...subjects].map((subject) => (
        <button
          key={subject ?? "all"}
          type="button"
          aria-pressed={subject === selected}
          onClick={() => {
            onChoose(subject);
          }}
          className="min-h-11 cursor-pointer rounded-[4px] border border-rule bg-transparent px-4 font-body text-[0.95rem] leading-none font-semibold text-ivory transition-[background,color] duration-180 hover:bg-glow aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-ink"
        >
          <Bilingual text={subject ? SUBJECT_NAMES[subject] : ESSAY_FILTER.all} />
        </button>
      ))}
      <span role="status" className="sr-only">
        <Bilingual text={essayCount(count)} />
      </span>
    </div>
  );
}
