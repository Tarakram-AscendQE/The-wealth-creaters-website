import type { Channel, Localized } from "@/types/content";

interface ChannelCopy {
  readonly invitation: Localized;
  /** In the phone action bar. */
  readonly short: Localized;
  /** Shown when the button is pressed while config.js has no link. */
  readonly missing: Localized;
}

export const CHANNELS: Readonly<Record<Channel, ChannelCopy>> = {
  youtube: {
    invitation: { te: "యూట్యూబ్‌లో సబ్‌స్క్రైబ్ చేయండి", en: "Subscribe on YouTube" },
    short: { te: "సబ్‌స్క్రైబ్", en: "Subscribe" },
    missing: {
      te: "యూట్యూబ్ ఛానెల్ లింక్ ఇంకా చేర్చలేదు.",
      en: "The YouTube channel link has not been added yet.",
    },
  },
  whatsapp: {
    invitation: { te: "వాట్సాప్ ఛానెల్‌లో చేరండి", en: "Join the WhatsApp channel" },
    short: { te: "వాట్సాప్", en: "WhatsApp" },
    missing: {
      te: "వాట్సాప్ ఛానెల్ లింక్ ఇంకా చేర్చలేదు.",
      en: "The WhatsApp channel link has not been added yet.",
    },
  },
};
