import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { SampleTag } from "@/components/common/SampleTag";
import { SiteLink } from "@/components/common/SiteLink";
import { essayPath } from "@/constants/routes";
import { SUBJECT_NAMES } from "@/constants/subjects";
import { ESSAY_LIST, readingTime } from "@/content/essayPages";
import type { Language, Localized } from "@/types/content";
import type { EssaySummary } from "@/types/essay";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/date";
import { CoverText, HeadingCover, PictureCover } from "./EssayCardCover";
import { CARD, CARD_GRID, CARD_TITLE } from "./essayCardStyles";

/** The essays page's list, on the paper surface. */
export function EssayCards({ essays }: { readonly essays: readonly EssaySummary[] }) {
  return (
    <ul className={CARD_GRID}>
      {essays.map((essay) => (
        <EssayCard key={essay.slug} essay={essay} />
      ))}
    </ul>
  );
}

/** What each of the page's two languages shows: Telugu wherever a translation is missing. */
const VIEWS = [
  { language: "te", only: "te-only" },
  { language: "en", only: "en-only" },
] as const satisfies readonly { readonly language: Language; readonly only: string }[];

const languageOf = (text: Localized, wanted: Language): Language => (text[wanted] ? wanted : "te");

function EssayCard({ essay }: { readonly essay: EssaySummary }) {
  const [pictureFailed, setPictureFailed] = useState(false);
  const picture = pictureFailed ? undefined : essay.cover;
  const { title, summary, author, subject } = essay;
  // The link covers the whole card, and is read out as the heading alone.
  const link = "no-underline after:absolute after:inset-0 focus-visible:outline-none";
  return (
    <li
      className={cn(
        CARD,
        "group relative transition-[border-color] duration-180 hover:border-bronze has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-3 has-[a:focus-visible]:outline-ink",
      )}
    >
      {picture ? (
        <PictureCover
          address={picture}
          onFail={() => {
            setPictureFailed(true);
          }}
        />
      ) : (
        <HeadingCover>
          <h2 className="text-[length:inherit]">
            <SiteLink href={essayPath(essay.slug)} className={link}>
              {VIEWS.map(({ language, only }) => {
                const shown = languageOf(title, language);
                return <CoverText key={language} text={title[shown]} language={shown} className={only} />;
              })}
            </SiteLink>
          </h2>
        </HeadingCover>
      )}
      <div className="flex flex-1 flex-col px-5 pt-[18px]">
        {subject || essay.sample ? (
          <p className="flex min-h-6 flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.92rem] leading-[1.5] text-umber">
            {subject ? <Bilingual text={SUBJECT_NAMES[subject]} /> : null}
            {essay.sample ? <SampleTag text={ESSAY_LIST.sample} onPaper /> : null}
          </p>
        ) : null}
        {picture ? (
          <h2 className="mt-1 text-[length:inherit]">
            <SiteLink href={essayPath(essay.slug)} className={link}>
              {VIEWS.map(({ language, only }) => {
                const shown = languageOf(title, language);
                return (
                  <span
                    key={language}
                    lang={shown}
                    className={cn("block [overflow-wrap:anywhere]", CARD_TITLE[shown], only)}
                  >
                    {title[shown]}
                  </span>
                );
              })}
            </SiteLink>
          </h2>
        ) : null}
        {VIEWS.map(({ language, only }) => {
          const shown = languageOf(summary, language);
          return (
            <p
              key={language}
              lang={shown}
              className={cn("mt-1.5 line-clamp-3 text-[1rem] leading-[1.6] [overflow-wrap:anywhere] text-slate", only)}
            >
              {summary[shown]}
            </p>
          );
        })}
        <p className="mt-auto pt-5 pb-3.5 text-[0.9rem] leading-[1.5] text-slate">
          <Bilingual text={{ te: author.te, en: author.en || author.te }} /> ·{" "}
          <Bilingual text={formatDate(essay.date)} />
        </p>
      </div>
      <p className="flex min-h-[52px] flex-wrap items-center justify-between gap-x-4 border-t border-ink-rule px-5 py-2 text-[0.92rem] leading-[1.4]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-ink underline-offset-3 group-hover:underline">
          <Bilingual text={ESSAY_LIST.read} />
          <ArrowRight aria-hidden="true" className="-mt-1 size-[17px] flex-none" />
        </span>
        <span className="text-slate">
          <Bilingual text={readingTime(essay.minutes)} />
        </span>
      </p>
    </li>
  );
}
