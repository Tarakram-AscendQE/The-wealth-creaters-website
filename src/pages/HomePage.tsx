import { PageLinks } from "@/components/common/PageLinks";
import { EssaysSection } from "@/components/home/EssaysSection";
import { FaqSection } from "@/components/home/FaqSection";
import { HeroSection } from "@/components/home/HeroSection";
import { JoinSection } from "@/components/home/JoinSection";
import { PartnersSection } from "@/components/home/PartnersSection";
import { TeamSection } from "@/components/home/TeamSection";
import { SITE_GUIDE } from "@/content/pageLinks";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { HOME_META } from "@/routes/pageMeta";

export default function HomePage() {
  useDocumentHead(HOME_META);
  return (
    <>
      <HeroSection />
      <PageLinks {...SITE_GUIDE} />
      <EssaysSection />
      <TeamSection />
      <FaqSection />
      <PartnersSection />
      <JoinSection />
    </>
  );
}
