import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Section, SectionHeader } from "@/components/common/Section";
import { SiteLink } from "@/components/common/SiteLink";
import { EssayList } from "@/components/essays/EssayList";
import { ROUTES, SECTIONS } from "@/constants/routes";
import { ESSAYS_TEASER } from "@/content/home/essaysTeaser";

const NEWEST = 3;

export function EssaysSection() {
  return (
    <Section id={SECTIONS.essays}>
      <SectionHeader title={ESSAYS_TEASER.title} intro={ESSAYS_TEASER.intro} />
      <EssayList limit={NEWEST} />
      <p className="mt-[26px]">
        <SiteLink href={ROUTES.essays} className={buttonStyles()}>
          <Bilingual text={ESSAYS_TEASER.all} />
        </SiteLink>
      </p>
    </Section>
  );
}
