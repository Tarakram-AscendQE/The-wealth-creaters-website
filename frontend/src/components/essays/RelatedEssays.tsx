import { Bilingual } from "@/components/common/Bilingual";
import { SiteLink } from "@/components/common/SiteLink";
import { essayPath } from "@/constants/routes";
import { SUBJECT_NAMES } from "@/constants/subjects";
import { ESSAY_PAGE } from "@/content/essayPages";
import { usePublishedEssays } from "@/hooks/usePublishedEssays";
import { relatedEssays } from "@/services/essays";
import type { Language } from "@/types/content";
import type { EssaySummary } from "@/types/essay";
import { formatDate } from "@/utils/date";

/** What to read next, on the paper surface at the end of an essay. */
export function RelatedEssays({ essay }: { readonly essay: EssaySummary }) {
  const related = relatedEssays(essay, usePublishedEssays() ?? []);
  if (related.length === 0) return null;
  return (
    <section className="mt-[46px]">
      <h2 className="text-[1.5rem] text-ink">
        <Bilingual text={ESSAY_PAGE.related} />
      </h2>
      <ul className="mt-3.5 border-t border-ink-rule">
        {related.map(({ slug, title, date, subject }) => {
          const details = (language: Language) =>
            [subject && SUBJECT_NAMES[subject][language], formatDate(date)[language]].filter(Boolean).join(" · ");
          return (
            <li key={slug} className="border-b border-ink-rule">
              <SiteLink href={essayPath(slug)} className="group block py-4 no-underline">
                <h3 className="text-[1.18rem] text-ink group-hover:underline group-hover:underline-offset-3">
                  <Bilingual text={{ te: title.te, en: title.en || title.te }} />
                </h3>
                <p className="mt-1 text-[0.9rem] text-slate">
                  <Bilingual text={{ te: details("te"), en: details("en") }} />
                </p>
              </SiteLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
