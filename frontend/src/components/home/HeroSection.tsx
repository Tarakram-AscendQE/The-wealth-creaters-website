import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ChannelButtons } from "@/components/common/ChannelButtons";
import { Container } from "@/components/common/Container";
import { SiteLink } from "@/components/common/SiteLink";
import { CalendarIcon } from "@/components/icons/Icons";
import { ROUTES, SECTIONS } from "@/constants/routes";
import { PUBLIC_FILES } from "@/constants/site";
import { HERO } from "@/content/home/hero";

export function HeroSection() {
  return (
    <section
      id={SECTIONS.home}
      className="relative overflow-hidden bg-[radial-gradient(ellipse_46%_70%_at_76%_78%,rgba(242,185,59,.2),transparent_70%),linear-gradient(180deg,#050f2e,#091848)]"
    >
      <Container className="relative z-2 pt-[clamp(44px,7vw,92px)] pb-[clamp(96px,11vw,150px)] upto-820:pb-2">
        <h1 className="max-w-[10.5em] text-[clamp(2.4rem,6vw,4.8rem)] text-ivory lang-te:leading-[1.3]">
          <Bilingual text={HERO.title} />
        </h1>
        <BilingualParagraph
          text={HERO.intro}
          className="mt-[22px] mb-[30px] max-w-[30em] text-[clamp(1.05rem,1.5vw,1.24rem)] text-haze"
        />
        <div className="flex max-w-[560px] flex-wrap gap-3">
          <ChannelButtons />
          <SiteLink className={buttonStyles()} href={ROUTES.events}>
            <CalendarIcon />
            <Bilingual text={HERO.register} />
          </SiteLink>
        </div>
        <p className="mt-[22px] text-[0.98rem] text-haze">
          <Bilingual text={HERO.free} />
        </p>
        <p className="mt-1.5 text-[1rem] font-semibold text-gold">
          <Bilingual text={HERO.motto} />
        </p>
      </Container>
      {/* Fades into the night sky on three sides. */}
      <img
        src={PUBLIC_FILES.heroImage}
        width="1456"
        height="530"
        alt={HERO.imageAlt}
        className="absolute right-[max(-40px,calc((100vw-1500px)/2))] bottom-0 z-1 aspect-[1456/530] w-[min(58vw,860px)] max-w-none animate-dawn [mask-image:linear-gradient(90deg,transparent_0,#000_19%,#000_74%,transparent_100%),linear-gradient(180deg,transparent_0,#000_26%)] [mask-composite:intersect] object-cover upto-820:relative upto-820:right-auto upto-820:-ml-[6vw] upto-820:w-[150vw]"
      />
    </section>
  );
}
