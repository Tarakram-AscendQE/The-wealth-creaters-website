import { CompoundingSection } from "@/components/home/CompoundingSection";
import { EssaysSection } from "@/components/home/EssaysSection";
import { EventsSection } from "@/components/home/EventsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { HeroSection } from "@/components/home/HeroSection";
import { JoinSection } from "@/components/home/JoinSection";
import { PartnersSection } from "@/components/home/PartnersSection";
import { PledgeSection } from "@/components/home/PledgeSection";
import { ScamCheckSection } from "@/components/home/ScamCheckSection";
import { ShowsSection } from "@/components/home/ShowsSection";
import { StartHereSection } from "@/components/home/StartHereSection";
import { SubjectsSection } from "@/components/home/SubjectsSection";
import { TeamSection } from "@/components/home/TeamSection";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { HOME_META } from "@/routes/pageMeta";

export default function HomePage() {
  useDocumentHead(HOME_META);
  return (
    <>
      <HeroSection />
      <StartHereSection />
      <SubjectsSection />
      <ShowsSection />
      <EssaysSection />
      <PledgeSection />
      <ScamCheckSection />
      <CompoundingSection />
      <EventsSection />
      <TeamSection />
      <FaqSection />
      <PartnersSection />
      <JoinSection />
    </>
  );
}
