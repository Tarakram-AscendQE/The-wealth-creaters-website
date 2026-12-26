import { Container } from "@/components/common/Container";
import { PageHeading } from "@/components/common/PageHeading";
import { EssayList } from "@/components/essays/EssayList";
import { ESSAYS_NEED_SCRIPT, ESSAYS_PAGE_INTRO } from "@/content/essayPages";
import { ESSAYS_LABEL } from "@/content/site";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { ESSAYS_META } from "@/routes/pageMeta";

export default function EssaysPage() {
  useDocumentHead(ESSAYS_META);
  return (
    <>
      <PageHeading title={ESSAYS_LABEL} intro={ESSAYS_PAGE_INTRO} />
      <Container className="pb-band">
        <EssayList />
        <noscript>
          <p className="my-[1em]">{ESSAYS_NEED_SCRIPT}</p>
        </noscript>
      </Container>
    </>
  );
}
