import { PageHeading } from "@/components/common/PageHeading";
import { PageLinks } from "@/components/common/PageLinks";
import { EventDetails } from "@/components/events/EventDetails";
import { EventJourney } from "@/components/events/EventJourney";
import { EventsIntro } from "@/components/events/EventsIntro";
import { EVENTS } from "@/content/events/events";
import { NEXT_PAGES } from "@/content/pageLinks";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { EVENTS_META } from "@/routes/pageMeta";

export default function EventsPage() {
  useDocumentHead(EVENTS_META);
  return (
    <>
      <PageHeading title={EVENTS.title} intro={EVENTS.intro} />
      <EventsIntro />
      <EventDetails />
      <EventJourney />
      <PageLinks {...NEXT_PAGES.events} />
    </>
  );
}
