import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { Section, SectionHeader } from "@/components/common/Section";
import { SECTIONS } from "@/constants/routes";
import { SUBJECTS } from "@/content/home/subjects";
import type { Language, Localized } from "@/types/content";
import { cn } from "@/utils/cn";

export function SubjectsSection() {
  return (
    <Section id={SECTIONS.subjects}>
      <SectionHeader title={SUBJECTS.title} />
      <div className="mt-9 border-t border-rule">
        {SUBJECTS.subjects.map((subject) => (
          <article
            key={subject.name.en}
            className="grid grid-cols-[3fr_4fr_5fr] items-start gap-x-10 gap-y-3.5 border-b border-rule py-[30px] upto-860:grid-cols-1 upto-860:gap-2.5 upto-860:py-6"
          >
            <h3 className="text-[clamp(1.45rem,2.6vw,2rem)] text-sun">
              <Bilingual text={subject.name} />
            </h3>
            <div>
              <BilingualParagraph text={subject.summary} className="text-haze" />
              {subject.note ? (
                <BilingualParagraph text={subject.note} className="mt-2 text-[0.9rem] text-gold" />
              ) : null}
            </div>
            <Topics topics={subject.topics} language="te" />
            <Topics topics={subject.topics} language="en" />
          </article>
        ))}
      </div>
    </Section>
  );
}

function Topics({ topics, language }: { readonly topics: readonly Localized[]; readonly language: Language }) {
  return (
    <ul
      lang={language}
      className={cn(
        language === "te" ? "te-only" : "en-only",
        "grid grid-cols-2 gap-x-[26px] gap-y-2 text-[0.98rem] text-mist upto-430:grid-cols-1",
      )}
    >
      {topics.map((topic) => (
        <li
          key={topic[language]}
          className="relative pl-4 before:absolute before:top-[.72em] before:left-0 before:h-0.5 before:w-2 before:bg-gold before:content-[''] lang-en:before:top-[.68em]"
        >
          {topic[language]}
        </li>
      ))}
    </ul>
  );
}
