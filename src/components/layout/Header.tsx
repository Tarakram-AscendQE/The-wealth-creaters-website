import { useLocation } from "react-router";
import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ChannelLink } from "@/components/common/ChannelLink";
import { Container } from "@/components/common/Container";
import { SiteLink } from "@/components/common/SiteLink";
import { BrandMark } from "@/components/icons/BrandMark";
import { isHome, isWithin, ROUTES, SECTIONS } from "@/constants/routes";
import { SITE_NAME, SITE_NAME_CAPS, SITE_SHORT_NAME } from "@/constants/site";
import { HEADER_SUBSCRIBE, NAVIGATION } from "@/content/site";
import { useSectionHref } from "@/hooks/useSectionHref";
import { LanguageSwitch } from "./LanguageSwitch";

export function Header() {
  const { pathname } = useLocation();
  const sectionHref = useSectionHref();

  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-[rgba(5,15,46,.9)] backdrop-blur-[10px]">
      <Container className="flex min-h-[68px] items-center gap-[22px] upto-430:gap-2">
        <SiteLink
          href={isHome(pathname) ? sectionHref(SECTIONS.home) : ROUTES.home}
          aria-label={SITE_NAME}
          className="mr-auto flex min-w-0 items-center gap-3 no-underline"
        >
          <BrandMark className="h-[46px] w-[38px] flex-none" />
          <span className="min-w-0">
            <b className="block font-latin text-[1.7rem] leading-none font-bold tracking-[.01em]">{SITE_SHORT_NAME}</b>
            <i className="mt-[3px] block font-body text-[0.64rem] leading-[1.2] font-bold tracking-[.09em] whitespace-nowrap text-gold not-italic upto-430:whitespace-normal">
              {SITE_NAME_CAPS}
            </i>
          </span>
        </SiteLink>
        <nav aria-label="Pages" className="flex gap-5 text-[0.96rem] upto-1140:hidden">
          {NAVIGATION.map(({ label, href }) => (
            <SiteLink
              key={href}
              href={href}
              aria-current={isWithin(pathname, href) ? "page" : undefined}
              className="py-1.5 whitespace-nowrap text-mist no-underline hover:text-ivory aria-[current]:text-ivory aria-[current]:shadow-[inset_0_-2px_0_var(--color-gold)]"
            >
              <Bilingual text={label} />
            </SiteLink>
          ))}
        </nav>
        <LanguageSwitch className="flex-none" />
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
