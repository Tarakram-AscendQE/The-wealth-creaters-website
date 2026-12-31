import { useRef } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Container } from "@/components/common/Container";
import { PageTitle } from "@/components/common/PageHeading";
import { Pagination } from "@/components/common/Pagination";
import { EssayCards } from "@/components/essays/EssayCards";
import { EssayFilter } from "@/components/essays/EssayFilter";
import { EssaySearch } from "@/components/essays/EssaySearch";
import { ESSAY_LIST, ESSAYS_NEED_SCRIPT, ESSAYS_PAGE_INTRO } from "@/content/essayPages";
import { PAGE_NAMES } from "@/content/site";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { useEssayFilter } from "@/hooks/useEssayFilter";
import { usePublishedEssays } from "@/hooks/usePublishedEssays";
import { ESSAYS_META } from "@/routes/pageMeta";

export default function EssaysPage() {
  useDocumentHead(ESSAYS_META);
  const essays = usePublishedEssays();
  const { subjects, selected, search, page, pages, count, shown, choose, find, turnTo, showAll } =
    useEssayFilter(essays);
  const list = useRef<HTMLDivElement>(null);

  return (
    <section className="bg-paper pt-[clamp(40px,6vw,76px)] pb-band text-ink [--tone-focus:var(--color-ink)]">
      <Container>
        <PageTitle title={PAGE_NAMES.essays} intro={ESSAYS_PAGE_INTRO} onPaper />
        <div
          ref={list}
          className="mt-[clamp(28px,4vw,42px)] mb-[26px] flex flex-wrap items-center justify-between gap-x-6 gap-y-4"
        >
          {/* With one subject there is nothing to choose between. */}
          {subjects.length > 1 ? (
            <EssayFilter subjects={subjects} selected={selected} count={count} onChoose={choose} />
          ) : null}
          {essays && essays.length > 0 ? <EssaySearch value={search} onChange={find} /> : null}
        </div>
        {essays && essays.length > 0 && count === 0 ? (
          <div className="border-t border-ink-rule py-9">
            <h2 className="text-[1.4rem]">
              <Bilingual text={ESSAY_LIST.noMatch} />
            </h2>
            <p className="mt-1.5 text-slate">
              <Bilingual text={ESSAY_LIST.noMatchHelp} />
            </p>
            <button type="button" className={buttonStyles("paper", "default", "mt-5")} onClick={showAll}>
              <Bilingual text={ESSAY_LIST.showAll} />
            </button>
          </div>
        ) : (
          <EssayCards essays={shown ?? []} />
        )}
        {essays?.length === 0 ? (
          <p className="text-slate">
            <Bilingual text={ESSAY_LIST.empty} />
          </p>
        ) : null}
        <Pagination
          page={page}
          pages={pages}
          onTurn={(next) => {
            turnTo(next);
            list.current?.scrollIntoView();
          }}
          className="mt-8"
        />
        <noscript>
          <p className="my-[1em]">{ESSAYS_NEED_SCRIPT}</p>
        </noscript>
      </Container>
    </section>
  );
}
