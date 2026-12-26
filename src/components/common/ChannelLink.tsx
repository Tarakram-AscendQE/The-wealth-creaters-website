import type { ReactNode } from "react";
import { SECTIONS } from "@/constants/routes";
import { CHANNELS } from "@/content/channels";
import { useSectionHref } from "@/hooks/useSectionHref";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { useToast } from "@/hooks/useToast";
import { getLanguage } from "@/services/language";
import type { Channel } from "@/types/content";

interface ChannelLinkProps {
  readonly channel: Channel;
  readonly className?: string;
  readonly children: ReactNode;
}

/** Opens the YouTube or WhatsApp channel set in config.js, or says that its link is still missing. */
export function ChannelLink({ channel, className, children }: ChannelLinkProps) {
  const url = useSiteConfig().links[channel];
  const sectionHref = useSectionHref();
  const toast = useToast();

  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener" className={className}>
        {children}
      </a>
    );
  }
  return (
    <a
      href={sectionHref(SECTIONS.join)}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        toast(CHANNELS[channel].missing[getLanguage()]);
      }}
    >
      {children}
    </a>
  );
}
