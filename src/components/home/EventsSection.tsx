import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { SampleTag } from "@/components/common/SampleTag";
import { Section, SectionHeader } from "@/components/common/Section";
import { SECTIONS } from "@/constants/routes";
import { EVENTS } from "@/content/home/events";
import { EventInterestForm } from "./EventInterestForm";

export function EventsSection() {
  return (
    <Section
      id={SECTIONS.events}
      containerClassName="grid grid-cols-[6fr_5fr] items-start gap-[clamp(28px,5vw,72px)] upto-860:grid-cols-1"
    >
      <div>
        <SectionHeader title={EVENTS.title} intro={EVENTS.intro} />
        <ul className="mt-[30px] border-t border-rule">
          {EVENTS.kinds.map(({ title, summary }) => (
            <li key={title.en} className="border-b border-rule py-[18px]">
              <h3 className="text-[1.22rem]">
                <Bilingual text={title} />
              </h3>
              <BilingualParagraph text={summary} className="mt-1 text-mist" />
            </li>
          ))}
        </ul>
        <BilingualParagraph text={EVENTS.cityLine} className="mt-[22px] mb-2.5 text-haze" />
        <SampleTag text={EVENTS.sampleNote} />
      </div>
      <EventInterestForm />
    </Section>
  );
}
