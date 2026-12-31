import { ChannelButtons } from "@/components/common/ChannelButtons";
import { Container } from "@/components/common/Container";
import { PageHeading } from "@/components/common/PageHeading";
import { PageLinks } from "@/components/common/PageLinks";
import { LiveCommentarySection } from "@/components/shows/LiveCommentarySection";
import { QuestionsByShow } from "@/components/shows/QuestionsByShow";
import { ShowFormats } from "@/components/shows/ShowFormats";
import { WeeklyGuide } from "@/components/shows/WeeklyGuide";
import { NEXT_PAGES } from "@/content/pageLinks";
import { SHOWS } from "@/content/shows/shows";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { SHOWS_META } from "@/routes/pageMeta";

export default function ShowsPage() {
  useDocumentHead(SHOWS_META);
  return (
    <>
      <PageHeading title={SHOWS.title} intro={SHOWS.intro}>
        <div className="mt-[26px] flex flex-wrap gap-3">
          <ChannelButtons />
        </div>
      </PageHeading>
      <Container className="pb-band">
        <ShowFormats />
        <WeeklyGuide />
      </Container>
      <QuestionsByShow />
      <LiveCommentarySection />
      <PageLinks {...NEXT_PAGES.shows} />
    </>
  );
}
