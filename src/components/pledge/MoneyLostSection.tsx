import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Section, SectionHeader } from "@/components/common/Section";
import { Steps } from "@/components/common/Steps";
import { SECTIONS } from "@/constants/routes";
import { CYBER_CRIME_PHONE, CYBER_CRIME_URL } from "@/constants/site";
import { MONEY_LOST } from "@/content/pledge/scamHelp";

/** What to do after sending money to a fraudster, with the helpline one tap away. */
export function MoneyLostSection() {
  const { title, intro, call, portal, items } = MONEY_LOST;
  return (
    <Section
      id={SECTIONS.moneyLost}
      containerClassName="grid grid-cols-[5fr_7fr] items-start gap-x-[clamp(28px,5vw,72px)] gap-y-8 upto-860:grid-cols-1"
    >
      <div>
        <SectionHeader title={title} intro={intro} />
        <p className="mt-[26px] flex flex-wrap gap-3">
          <a href={`tel:${CYBER_CRIME_PHONE}`} className={buttonStyles("solid")}>
            <Bilingual text={call} />
          </a>
          <a href={CYBER_CRIME_URL} target="_blank" rel="noopener" className={buttonStyles()}>
            <Bilingual text={portal} />
          </a>
        </p>
      </div>
      <Steps steps={items} />
    </Section>
  );
}
