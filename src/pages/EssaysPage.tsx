import { Container } from "@/components/common/Container";
import { PageHeading } from "@/components/common/PageHeading";
import { EssayFilter } from "@/components/essays/EssayFilter";
import { EssayList } from "@/components/essays/EssayList";
import { ESSAYS_NEED_SCRIPT, ESSAYS_PAGE_INTRO } from "@/content/essayPages";
import { PAGE_NAMES } from "@/content/site";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { useEssayFilter } from "@/hooks/useEssayFilter";
import { usePublishedEssays } from "@/hooks/usePublishedEssays";
import { ESSAYS_META } from "@/routes/pageMeta";

export default function EssaysPage() {
  useDocumentHead(ESSAYS_META);
  const { subjects, selected, shown, choose } = useEssayFilter(usePublishedEssays());
  return (
    <>
      <PageHeading title={PAGE_NAMES.essays} intro={ESSAYS_PAGE_INTRO} />
      <Container className="pb-band">
        {/* With one subject there is nothing to choose between. */}
        {subjects.length > 1 ? (
          <EssayFilter subjects={subjects} selected={selected} count={shown?.length ?? 0} onChoose={choose} />
        ) : null}
        <EssayList essays={shown} />
        <noscript>
          <p className="my-[1em]">{ESSAYS_NEED_SCRIPT}</p>
        </noscript>
      </Container>
    </>
  );
}
