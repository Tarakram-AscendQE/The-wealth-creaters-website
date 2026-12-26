import { ChannelButtons } from "@/components/common/ChannelButtons";
import { Section, SectionHeader } from "@/components/common/Section";
import { SECTIONS } from "@/constants/routes";
import { JOIN } from "@/content/home/join";

export function JoinSection() {
  return (
    <Section id={SECTIONS.join} className="bg-[linear-gradient(180deg,#091848,#050f2e)]">
      <SectionHeader title={JOIN.title} intro={JOIN.text} titleClassName="max-w-[16em]" />
      <div className="mt-7 flex max-w-[560px] flex-wrap gap-3">
        <ChannelButtons />
      </div>
    </Section>
  );
}
