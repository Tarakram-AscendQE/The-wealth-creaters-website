import { useLocation } from "react-router";
import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ChannelLink } from "@/components/common/ChannelLink";
import { Container } from "@/components/common/Container";
import { SiteLink } from "@/components/common/SiteLink";
import { BrandMark } from "@/components/icons/BrandMark";
import { isHome, ROUTES, SECTIONS } from "@/constants/routes";
import { SITE_NAME, SITE_NAME_CAPS, SITE_SHORT_NAME } from "@/constants/site";
import { HEADER_SUBSCRIBE, NAVIGATION } from "@/content/site";
import { useSectionHref } from "@/hooks/useSectionHref";
import { LanguageSwitch } from "./LanguageSwitch";

export function Header() {
  const { pathname } = useLocation();
  const sectionHref = useSectionHref();
  const inEssays = pathname.startsWith("/blog");

  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-[rgba(5,15,46,.9)] backdrop-blur-[10px]">
      <Container className="flex min-h-[68px] items-center gap-[22px]">
        <SiteLink
          href={isHome(pathname) ? sectionHref(SECTIONS.home) : ROUTES.home}
          aria-label={SITE_NAME}
          className="mr-auto flex items-center gap-3 no-underline"
        >
          <BrandMark className="h-[46px] w-[38px] flex-none" />
          <span>
            <b className="block font-latin text-[1.7rem] leading-none font-bold tracking-[.01em]">{SITE_SHORT_NAME}</b>
            <i className="mt-[3px] block font-body text-[0.64rem] leading-[1.2] font-bold tracking-[.09em] whitespace-nowrap text-gold not-italic">
              {SITE_NAME_CAPS}
            </i>
          </span>
        </SiteLink>
        <nav aria-label="Sections" className="flex gap-5 text-[0.96rem] upto-1140:hidden">
          {NAVIGATION.map(({ label, section }) => (
            <SiteLink
              key={label.en}
              href={section ? sectionHref(section) : ROUTES.essays}
              aria-current={!section && inEssays ? "page" : undefined}
              className="py-1.5 whitespace-nowrap text-mist no-underline hover:text-ivory aria-[current]:text-ivory"
            >
              <Bilingual text={label} />
            </SiteLink>
          ))}
        </nav>
        <LanguageSwitch />
        <ChannelLink
          channel="youtube"
          className={buttonStyles("solid", "default", "whitespace-nowrap upto-1140:hidden")}
        >
          <Bilingual text={HEADER_SUBSCRIBE} />
        </ChannelLink>
      </Container>
    </header>
  );
}
