import { Bilingual } from "@/components/common/Bilingual";
import { SampleTag } from "@/components/common/SampleTag";
import { SHOWS } from "@/content/shows/shows";
import { useClientValue } from "@/hooks/useClientValue";
import { useLanguage } from "@/hooks/useLanguage";
import type { ScheduledShow } from "@/types/content";
import { cn } from "@/utils/cn";

const currentWeekday = () => new Date().getDay();

/** The week's shows, one row a day. */
export function WeeklyGuide() {
  const weekday = useClientValue<number | null>(currentWeekday, null);
  return (
    <>
      <div className="mt-14 mb-3.5 flex flex-wrap items-baseline gap-x-[18px] gap-y-3">
        <h2 className="text-[clamp(1.4rem,2.6vw,2rem)]">
          <Bilingual text={SHOWS.guideTitle} />
        </h2>
        <SampleTag text={SHOWS.sampleNote} />
      </div>
      <div className="border-t border-rule">
        {SHOWS.schedule.map((show) => (
          <GuideRow key={show.weekday} show={show} today={show.weekday === weekday} />
        ))}
      </div>
    </>
  );
}

/** One day of the weekly programme guide. Today's row is marked. */
function GuideRow({ show, today }: { readonly show: ScheduledShow; readonly today: boolean }) {
  const language = useLanguage();
  return (
    <div
      className={cn(
        "grid grid-cols-[150px_1fr_190px_130px] items-baseline gap-x-[26px] gap-y-1.5 border-b border-rule px-3.5 py-[18px] upto-860:grid-cols-2 upto-860:px-2.5 upto-860:py-4",
        today && "bg-today shadow-[inset_3px_0_0_var(--color-gold)]",
      )}
    >
      <div
        data-today={SHOWS.today[language]}
        className={cn(
          "font-semibold text-gold",
          today &&
            "after:ml-2 after:rounded-[3px] after:bg-gold after:px-[7px] after:py-0.5 after:text-[0.78rem] after:font-semibold after:whitespace-nowrap after:text-ink after:content-[attr(data-today)]",
        )}
      >
        <Bilingual text={show.day} />
      </div>
      <div className="upto-860:order-3 upto-860:col-span-full">
        <strong className="block font-display text-[1.18rem] font-bold lang-en:text-[1.25rem] lang-en:font-semibold">
          <Bilingual text={show.title} />
        </strong>
        <small className="block text-[0.95rem] text-mist">
          <Bilingual text={show.summary} />
        </small>
      </div>
      <div className="text-[0.95rem] text-mist upto-860:order-4 upto-860:col-span-full">
        <Bilingual text={show.subject} />
      </div>
      <div className="text-[0.95rem] text-mist upto-860:text-right">
        <Bilingual text={show.format} />
      </div>
    </div>
  );
}
