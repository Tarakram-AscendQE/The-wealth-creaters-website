import { Bilingual } from "@/components/common/Bilingual";
import { PageHeading } from "@/components/common/PageHeading";
import { PageLinks } from "@/components/common/PageLinks";
import { SubjectSection } from "@/components/subjects/SubjectSection";
import { NEXT_PAGES } from "@/content/pageLinks";
import { PAGE_NAMES } from "@/content/site";
import { SUBJECTS } from "@/content/subjects/subjects";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { useLanguage } from "@/hooks/useLanguage";
import { usePublishedEssays } from "@/hooks/usePublishedEssays";
import { SUBJECTS_META } from "@/routes/pageMeta";
import { subjectsOf } from "@/services/essays";

export default function SubjectsPage() {
  useDocumentHead(SUBJECTS_META);
  const language = useLanguage();
  const withEssays = subjectsOf(usePublishedEssays() ?? []);
  return (
    <>
      <PageHeading title={SUBJECTS.title} intro={SUBJECTS.intro}>
        <nav
          aria-label={PAGE_NAMES.subjects[language]}
          className="mt-[26px] mb-[clamp(20px,3vw,36px)] flex flex-wrap gap-2"
        >
          {SUBJECTS.subjects.map(({ id, name }) => (
            <a
              key={id}
              href={`#${id}`}
              className="flex min-h-11 items-center rounded-[4px] border border-rule px-4 text-[0.95rem] leading-[1.3] font-semibold no-underline transition-[background] duration-180 hover:bg-glow"
            >
              <Bilingual text={name} />
            </a>
          ))}
        </nav>
      </PageHeading>
      {SUBJECTS.subjects.map((subject) => (
        <SubjectSection key={subject.id} subject={subject} hasEssays={withEssays.includes(subject.id)} />
      ))}
      <PageLinks {...NEXT_PAGES.subjects} />
    </>
  );
}
