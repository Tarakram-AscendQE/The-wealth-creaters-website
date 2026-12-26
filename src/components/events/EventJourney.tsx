import { Section, SectionHeader } from "@/components/common/Section";
import { Steps } from "@/components/common/Steps";
import { EVENT_JOURNEY } from "@/content/events/journey";

export function EventJourney() {
  return (
    <Section containerClassName="grid grid-cols-[5fr_7fr] items-start gap-x-[clamp(28px,5vw,72px)] gap-y-8 upto-860:grid-cols-1">
      <div>
        <SectionHeader title={EVENT_JOURNEY.title} />
      </div>
      <Steps steps={EVENT_JOURNEY.items} />
    </Section>
  );
}
