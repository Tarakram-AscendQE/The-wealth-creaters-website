import type { ReactNode } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { ChannelLink } from "@/components/common/ChannelLink";
import { SiteLink } from "@/components/common/SiteLink";
import { CalendarIcon, ChatIcon, PageIcon, PlayIcon } from "@/components/icons/Icons";
import { ROUTES, SECTIONS } from "@/constants/routes";
import { CHANNELS } from "@/content/channels";
import { ESSAYS_LABEL, EVENTS_LABEL } from "@/content/site";
import { useSectionHref } from "@/hooks/useSectionHref";
import type { Localized } from "@/types/content";
import { cn } from "@/utils/cn";

const ITEM =
  "flex flex-col items-center gap-[3px] px-1 pt-2.5 pb-[11px] text-[0.8rem] leading-[1.3] font-semibold no-underline";
const PLAIN = cn(ITEM, "text-ivory");

function Label({ icon, text }: { readonly icon: ReactNode; readonly text: Localized }) {
  return (
    <>
      {icon}
      <Bilingual text={text} />
    </>
  );
}

/** The bar of quick actions along the bottom of phones and tablets. */
export function ActionBar() {
  const sectionHref = useSectionHref();
  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-30 hidden grid-cols-4 border-t border-rule bg-[rgba(5,15,46,.96)] upto-1140:grid"
    >
      <ChannelLink channel="youtube" className={cn(ITEM, "bg-gold text-ink")}>
        <Label icon={<PlayIcon />} text={CHANNELS.youtube.short} />
      </ChannelLink>
      <ChannelLink channel="whatsapp" className={PLAIN}>
        <Label icon={<ChatIcon />} text={CHANNELS.whatsapp.short} />
      </ChannelLink>
      <SiteLink href={ROUTES.essays} className={PLAIN}>
        <Label icon={<PageIcon />} text={ESSAYS_LABEL} />
      </SiteLink>
      <SiteLink href={sectionHref(SECTIONS.events)} className={PLAIN}>
        <Label icon={<CalendarIcon />} text={EVENTS_LABEL} />
      </SiteLink>
    </nav>
  );
}
