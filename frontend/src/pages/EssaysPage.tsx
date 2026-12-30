import { useRef } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Container } from "@/components/common/Container";
import { PageHeading } from "@/components/common/PageHeading";
import { Pagination } from "@/components/common/Pagination";
import { EssayFilter } from "@/components/essays/EssayFilter";
import { EssayList } from "@/components/essays/EssayList";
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
    <>
      <PageHeading title={PAGE_NAMES.essays} intro={ESSAYS_PAGE_INTRO} />
      <Container className="pb-band">
        <div ref={list} className="mt-[18px] flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          {/* With one subject there is nothing to choose between. */}
          {subjects.length > 1 ? (
            <EssayFilter subjects={subjects} selected={selected} count={count} onChoose={choose} />
          ) : null}
          {essays && essays.length > 0 ? <EssaySearch value={search} onChange={find} /> : null}
        </div>
        {essays && essays.length > 0 && count === 0 ? (
          <div className="mt-[30px] border-t border-rule py-9">
            <h2 className="text-[1.4rem]">
              <Bilingual text={ESSAY_LIST.noMatch} />
            </h2>
            <p className="mt-1.5 text-mist">
              <Bilingual text={ESSAY_LIST.noMatchHelp} />
            </p>
            <button type="button" className={buttonStyles("outline", "default", "mt-5")} onClick={showAll}>
              <Bilingual text={ESSAY_LIST.showAll} />
            </button>
          </div>
        ) : (
          <EssayList essays={shown} titles="h2" />
        )}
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
    </>
  );
}
