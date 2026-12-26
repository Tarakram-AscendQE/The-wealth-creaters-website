import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { Section, SectionHeader } from "@/components/common/Section";
import { SECTIONS } from "@/constants/routes";
import { WORDS } from "@/content/start/words";

/** Common words, each with an everyday explanation. */
export function WordsSection() {
  return (
    <Section id={SECTIONS.words}>
      <SectionHeader title={WORDS.title} intro={WORDS.intro} />
      <dl className="mt-9 mb-0 grid grid-cols-2 gap-x-14 border-t border-rule upto-860:grid-cols-1">
        {WORDS.words.map(({ word, meaning }) => (
          <div
            key={word.en}
            className="grid grid-cols-[minmax(0,2fr)_minmax(0,5fr)] items-baseline gap-x-5 gap-y-1 border-b border-rule py-[18px] upto-430:grid-cols-1"
          >
            <dt className="font-display text-[1.18rem] leading-[1.38] font-bold text-sun lang-en:font-semibold">
              <Bilingual text={word} />
            </dt>
            <dd className="m-0">
              <BilingualParagraph text={meaning} className="text-mist" />
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
