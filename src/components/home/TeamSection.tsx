import { Section, SectionHeader } from "@/components/common/Section";
import { SECTIONS } from "@/constants/routes";
import { TEAM } from "@/content/home/team";

export function TeamSection() {
  return (
    <Section id={SECTIONS.team}>
      <SectionHeader title={TEAM.title} intro={TEAM.text} />
    </Section>
  );
}
