import { PageLinks } from "@/components/common/PageLinks";
import { MoneyLostSection } from "@/components/pledge/MoneyLostSection";
import { PledgeSection } from "@/components/pledge/PledgeSection";
import { ScamCheckSection } from "@/components/pledge/ScamCheckSection";
import { ScamReasonsSection } from "@/components/pledge/ScamReasonsSection";
import { NEXT_PAGES } from "@/content/pageLinks";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { PLEDGE_META } from "@/routes/pageMeta";

export default function OurWordPage() {
  useDocumentHead(PLEDGE_META);
  return (
    <>
      <PledgeSection />
      <ScamCheckSection />
      <ScamReasonsSection />
      <MoneyLostSection />
      <PageLinks {...NEXT_PAGES.pledge} />
    </>
  );
}
