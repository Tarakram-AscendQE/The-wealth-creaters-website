import { Bilingual } from "@/components/common/Bilingual";
import { DashList } from "@/components/common/DashList";
import { Section, SectionHeader } from "@/components/common/Section";
import { SHOWS } from "@/content/shows/shows";
import { QUESTIONS_BY_SHOW } from "@/content/shows/watching";

/** Examples of the questions each show takes up. */
export function QuestionsByShow() {
  return (
    <Section>
      <SectionHeader title={QUESTIONS_BY_SHOW.title} intro={QUESTIONS_BY_SHOW.intro} />
      <div className="mt-9 grid grid-cols-2 gap-x-14 border-t border-rule upto-860:grid-cols-1">
        {SHOWS.schedule.map(({ weekday, day, title, questions }) =>
          questions ? (
            <div key={weekday} className="border-b border-rule py-[22px]">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-[1.22rem]">
                  <Bilingual text={title} />
                </h3>
                <span className="text-[0.95rem] font-semibold text-gold">
                  <Bilingual text={day} />
                </span>
              </div>
              <DashList items={questions} className="mt-2 text-mist" />
            </div>
          ) : null,
        )}
      </div>
    </Section>
  );
}
