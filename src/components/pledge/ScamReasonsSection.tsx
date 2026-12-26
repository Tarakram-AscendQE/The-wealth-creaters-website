import { Column, Columns } from "@/components/common/Columns";
import { Section, SectionHeader } from "@/components/common/Section";
import { SCAM_REASONS } from "@/content/pledge/scamHelp";

/** Why each sign in the scam check is a warning. */
export function ScamReasonsSection() {
  return (
    <Section>
      <SectionHeader title={SCAM_REASONS.title} intro={SCAM_REASONS.intro} />
      <Columns count={4} className="mt-9">
        {SCAM_REASONS.items.map((item) => (
          <Column key={item.title.en} {...item} />
        ))}
      </Columns>
    </Section>
  );
}
