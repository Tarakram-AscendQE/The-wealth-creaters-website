import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { Container } from "@/components/common/Container";
import { SampleTag } from "@/components/common/SampleTag";
import { EVENTS } from "@/content/events/events";
import { EventInterestForm } from "./EventInterestForm";

/** The kinds of event and the cities, beside the form to register interest. */
export function EventsIntro() {
  return (
    <Container className="mt-3 grid grid-cols-[6fr_5fr] items-start gap-[clamp(28px,5vw,72px)] pb-band upto-860:grid-cols-1">
      <div>
        <ul className="border-t border-rule">
          {EVENTS.kinds.map(({ title, summary }) => (
            <li key={title.en} className="border-b border-rule py-[18px]">
              <h2 className="text-[1.22rem]">
                <Bilingual text={title} />
              </h2>
              <BilingualParagraph text={summary} className="mt-1 text-mist" />
            </li>
          ))}
        </ul>
        <BilingualParagraph text={EVENTS.cityLine} className="mt-[22px] mb-2.5 text-haze" />
        <SampleTag text={EVENTS.sampleNote} />
      </div>
      <EventInterestForm />
    </Container>
  );
}
