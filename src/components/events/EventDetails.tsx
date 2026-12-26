import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { DashList } from "@/components/common/DashList";
import { Section, SectionHeader } from "@/components/common/Section";
import { EVENTS } from "@/content/events/events";
import { EVENT_DETAILS } from "@/content/events/journey";
import type { Localized } from "@/types/content";

/** Who each kind of event is for, what it takes up, and what to bring. */
export function EventDetails() {
  return (
    <Section>
      <SectionHeader title={EVENT_DETAILS.title} />
      <div className="mt-9 border-t border-rule">
        {EVENTS.kinds.map(({ title, audience, questions, prepare }) => (
          <article
            key={title.en}
            className="grid grid-cols-[3fr_4fr_4fr] items-start gap-x-10 gap-y-5 border-b border-rule py-[30px] upto-860:grid-cols-1 upto-860:py-6"
          >
            <h3 className="text-[clamp(1.3rem,2.2vw,1.6rem)] text-sun">
              <Bilingual text={title} />
            </h3>
            <div>
              <Label text={EVENT_DETAILS.audience} />
              <BilingualParagraph text={audience} className="text-mist" />
              <Label text={EVENT_DETAILS.prepare} className="mt-4" />
              <BilingualParagraph text={prepare} className="text-mist" />
            </div>
            <div>
              <Label text={EVENT_DETAILS.questions} />
              <DashList items={questions} className="mt-1 text-mist" />
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Label({ text, className }: { readonly text: Localized; readonly className?: string }) {
  return (
    <h4 className={`m-0 text-[1rem] font-semibold text-haze ${className ?? ""}`}>
      <Bilingual text={text} />
    </h4>
  );
}
