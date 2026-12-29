import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { Section, SectionHeader } from "@/components/common/Section";
import { SECTIONS } from "@/constants/routes";
import { FAQ } from "@/content/home/faq";

export function FaqSection() {
  return (
    <Section id={SECTIONS.questions}>
      <SectionHeader title={FAQ.title} />
      <div className="mt-[30px] grid grid-cols-2 gap-x-14 border-t border-rule upto-860:grid-cols-1">
        {FAQ.questions.map(({ question, answer }) => (
          <div key={question.en} className="border-b border-rule py-[22px]">
            <h3 className="text-[1.22rem]">
              <Bilingual text={question} />
            </h3>
            <BilingualParagraph text={answer} className="mt-1.5 text-mist" />
          </div>
        ))}
      </div>
    </Section>
  );
}
