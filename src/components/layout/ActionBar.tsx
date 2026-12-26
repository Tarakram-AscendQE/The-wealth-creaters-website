import { type ReactNode } from "react";
import { useLocation } from "react-router";
import { Bilingual } from "@/components/common/Bilingual";
import { ChannelLink } from "@/components/common/ChannelLink";
import { SiteLink } from "@/components/common/SiteLink";
import { CalendarIcon, ChatIcon, MenuIcon, PageIcon, PlayIcon } from "@/components/icons/Icons";
import { isWithin, ROUTES } from "@/constants/routes";
import { CHANNELS } from "@/content/channels";
import { MENU_LABEL, NAVIGATION, PAGE_NAMES } from "@/content/site";
import { useDisclosure } from "@/hooks/useDisclosure";
import type { Localized } from "@/types/content";
import { cn } from "@/utils/cn";

const ITEM =
  "flex flex-col items-center gap-[3px] px-1 pt-2.5 pb-[11px] text-[0.8rem] leading-[1.3] font-semibold no-underline upto-430:text-[0.74rem]";
const PLAIN = cn(ITEM, "text-ivory aria-[current]:text-sun");

const MENU_ID = "page-menu";

function Label({ icon, text }: { readonly icon: ReactNode; readonly text: Localized }) {
  return (
    <>
      {icon}
      <Bilingual text={text} />
    </>
  );
}

/** The bar along the bottom of phones and tablets: quick actions, and the menu that the header has no room for. */
export function ActionBar() {
  const { pathname } = useLocation();
  const { open, toggle, close, containerRef, buttonRef } = useDisclosure<HTMLDivElement>();
  const currentPage = (href: string) => (isWithin(pathname, href) ? "page" : undefined);

  return (
    <div
      ref={containerRef}
      className="fixed inset-x-0 bottom-0 z-30 hidden border-t border-rule bg-[rgba(5,15,46,.96)] upto-1140:block"
    >
      <nav aria-label="Quick actions" className="grid grid-cols-5">
        <ChannelLink channel="youtube" className={cn(ITEM, "bg-gold text-ink")}>
          <Label icon={<PlayIcon />} text={CHANNELS.youtube.short} />
        </ChannelLink>
        <ChannelLink channel="whatsapp" className={PLAIN}>
          <Label icon={<ChatIcon />} text={CHANNELS.whatsapp.short} />
        </ChannelLink>
        <SiteLink href={ROUTES.essays} aria-current={currentPage(ROUTES.essays)} className={PLAIN}>
          <Label icon={<PageIcon />} text={PAGE_NAMES.essays} />
        </SiteLink>
        <SiteLink href={ROUTES.events} aria-current={currentPage(ROUTES.events)} className={PLAIN}>
          <Label icon={<CalendarIcon />} text={PAGE_NAMES.events} />
        </SiteLink>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={MENU_ID}
          onClick={toggle}
          className={cn(ITEM, "cursor-pointer border-0 bg-transparent font-body text-ivory aria-expanded:bg-glow")}
        >
          <Label icon={<MenuIcon />} text={MENU_LABEL} />
        </button>
      </nav>
      {/* After the button in the page, so that the keyboard reaches it next; above the bar on the screen. */}
      <nav
        id={MENU_ID}
        aria-label="Pages"
        hidden={!open}
        className="absolute inset-x-0 bottom-full max-h-[calc(100dvh-160px)] overflow-y-auto border-t border-rule bg-night px-5 py-2 shadow-[0_-18px_40px_rgba(0,0,0,.45)] [&:not([hidden])]:grid [&:not([hidden])]:grid-cols-2 [&:not([hidden])]:gap-x-7 upto-430:[&:not([hidden])]:grid-cols-1"
      >
        {NAVIGATION.map(({ label, href }) => (
          <SiteLink
            key={href}
            href={href}
            onClick={close}
            aria-current={currentPage(href)}
            className="flex min-h-[52px] items-center border-b border-rule text-[1.06rem] font-semibold text-haze no-underline aria-[current]:text-sun"
          >
            <Bilingual text={label} />
          </SiteLink>
        ))}
      </nav>
    </div>
  );
}
