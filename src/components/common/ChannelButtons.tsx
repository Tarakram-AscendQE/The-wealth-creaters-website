import { ChatIcon, PlayIcon } from "@/components/icons/Icons";
import { CHANNELS } from "@/content/channels";
import { Bilingual } from "./Bilingual";
import { buttonStyles } from "./buttonStyles";
import { ChannelLink } from "./ChannelLink";

/** "Subscribe on YouTube" and "Join the WhatsApp channel". */
export function ChannelButtons() {
  return (
    <>
      <ChannelLink channel="youtube" className={buttonStyles("solid")}>
        <PlayIcon />
        <Bilingual text={CHANNELS.youtube.invitation} />
      </ChannelLink>
      <ChannelLink channel="whatsapp" className={buttonStyles()}>
        <ChatIcon />
        <Bilingual text={CHANNELS.whatsapp.invitation} />
      </ChannelLink>
    </>
  );
}
