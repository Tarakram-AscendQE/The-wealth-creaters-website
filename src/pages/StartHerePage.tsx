import { PageHeading } from "@/components/common/PageHeading";
import { PageLinks } from "@/components/common/PageLinks";
import { CompoundingSection } from "@/components/start/CompoundingSection";
import { SituationPicker } from "@/components/start/SituationPicker";
import { WordsSection } from "@/components/start/WordsSection";
import { NEXT_PAGES } from "@/content/pageLinks";
import { START_HERE } from "@/content/start/startHere";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { START_META } from "@/routes/pageMeta";

export default function StartHerePage() {
  useDocumentHead(START_META);
  return (
    <>
      <PageHeading title={START_HERE.title} intro={START_HERE.intro} />
      <SituationPicker />
      <WordsSection />
      <CompoundingSection />
      <PageLinks {...NEXT_PAGES.start} />
    </>
  );
}
