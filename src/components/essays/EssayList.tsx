import { Bilingual } from "@/components/common/Bilingual";
import { SampleTag } from "@/components/common/SampleTag";
import { SiteLink } from "@/components/common/SiteLink";
import { essayPath } from "@/constants/routes";
import { ESSAY_LIST, readingTime } from "@/content/essayPages";
import { usePublishedEssays } from "@/hooks/usePublishedEssays";
import type { Localized } from "@/types/content";
import type { EssaySummary } from "@/types/essay";
import { formatDate } from "@/utils/date";

/** The published essays, newest first. */
export function EssayList({ limit }: { readonly limit?: number }) {
  const essays = usePublishedEssays();
  return (
    <div className="mt-[30px] border-t border-rule">
      {essays?.slice(0, limit).map((essay) => (
        <EssayRow key={essay.slug} essay={essay} />
      ))}
      {essays?.length === 0 ? (
        <p className="my-[1em] py-6 text-mist">
          <Bilingual text={ESSAY_LIST.empty} />
        </p>
      ) : null}
    </div>
  );
}

/** Shows the Telugu text wherever a translation is missing. */
function withFallback({ te, en }: Localized): Localized {
  return { te, en: en || te };
}

function EssayRow({ essay }: { readonly essay: EssaySummary }) {
  const author = withFallback(essay.author);
  const time = readingTime(essay.minutes);
  return (
    <SiteLink
      href={essayPath(essay.slug)}
      className="group grid grid-cols-[170px_1fr] items-baseline gap-x-8 gap-y-1.5 border-b border-rule py-6 no-underline upto-700:grid-cols-1"
    >
      <span className="text-[0.95rem] font-semibold text-gold">
        <Bilingual text={formatDate(essay.date)} />
      </span>
      <span>
        {essay.sample ? <SampleTag text={ESSAY_LIST.sample} /> : null}
        <h3 className="text-[clamp(1.3rem,2.4vw,1.7rem)] group-hover:text-sun">
          <Bilingual text={withFallback(essay.title)} />
        </h3>
        <p className="mt-1.5 max-w-[68ch] text-mist">
          <Bilingual text={withFallback(essay.summary)} />
        </p>
        <p className="mt-2 max-w-[68ch] text-[0.9rem] text-mist">
          <Bilingual text={{ te: `${author.te} · ${time.te}`, en: `${author.en} · ${time.en}` }} />
        </p>
      </span>
    </SiteLink>
  );
}
