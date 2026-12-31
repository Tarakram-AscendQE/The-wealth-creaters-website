import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { DashList } from "@/components/common/DashList";
import { Section } from "@/components/common/Section";
import { SiteLink } from "@/components/common/SiteLink";
import { essaysOnSubject } from "@/constants/routes";
import { SUBJECTS } from "@/content/subjects/subjects";
import type { Subject } from "@/types/content";

interface SubjectSectionProps {
  readonly subject: Subject;
  /** Whether there is an essay on this subject to link to. */
  readonly hasEssays: boolean;
}

/** One subject: what there is to learn in it, and what to ask before deciding. */
export function SubjectSection({ subject, hasEssays }: SubjectSectionProps) {
  return (
    <Section
      id={subject.id}
      containerClassName="grid grid-cols-[4fr_7fr] items-start gap-x-[clamp(28px,5vw,72px)] gap-y-8 upto-860:grid-cols-1"
    >
      <div>
        <h2 className="text-sun">
          <Bilingual text={subject.name} />
        </h2>
        <BilingualParagraph text={subject.summary} className="mt-3.5 max-w-[60ch] text-[1.06rem] text-haze" />
        {subject.note ? <BilingualParagraph text={subject.note} className="mt-2 text-[0.95rem] text-gold" /> : null}
        {hasEssays ? (
          <p className="mt-6">
            <SiteLink href={essaysOnSubject(subject.id)} className={buttonStyles()}>
              <Bilingual text={SUBJECTS.essays} />
            </SiteLink>
          </p>
        ) : null}
      </div>
      <div>
        <div className="border-t border-rule">
          {subject.topics.map(({ name, explanation }) => (
            <div key={name.en} className="border-b border-rule py-[18px]">
              <h3 className="text-[1.22rem]">
                <Bilingual text={name} />
              </h3>
              <BilingualParagraph text={explanation} className="mt-1 max-w-[68ch] text-mist" />
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-[6px] border border-rule bg-indigo p-[clamp(22px,3.2vw,34px)]">
          <h3 className="text-[1.22rem] text-sun">
            <Bilingual text={SUBJECTS.questionsTitle} />
          </h3>
          <DashList items={subject.questions} className="mt-3.5 text-haze" />
        </div>
      </div>
    </Section>
  );
}
