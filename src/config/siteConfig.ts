/**
 * Reads the settings in public/assets/config.js (window.TWC). That file is edited by hand on the host,
 * so nothing in it is trusted: a missing or mistyped value falls back to its safe default.
 */
import { DEFAULT_SITE_URL } from "@/constants/site";
import type { LaunchStyle, SiteConfig } from "@/types/config";

export const LAUNCH_STYLES = ["lamp", "bell", "sunrise"] as const satisfies readonly LaunchStyle[];

/** Used while prerendering, and whenever config.js cannot be read. */
export const DEFAULT_CONFIG: SiteConfig = {
  previewMode: false,
  links: { youtube: "", whatsapp: "" },
  contact: { phone: "", email: "", address: "" },
  formEndpoint: "",
  launch: { at: "", gate: false, style: "lamp", sound: true, showUntil: "" },
  siteUrl: DEFAULT_SITE_URL,
};

type Fields = Readonly<Record<string, unknown>>;

function fields(value: unknown): Fields {
  return typeof value === "object" && value !== null ? (value as Fields) : {};
}

function text(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

export function readSiteConfig(raw: unknown): SiteConfig {
  const root = fields(raw);
  const links = fields(root.links);
  const contact = fields(root.contact);
  const launch = fields(root.launch);
  return {
    previewMode: Boolean(root.previewMode),
    links: { youtube: text(links.youtube), whatsapp: text(links.whatsapp) },
    contact: { phone: text(contact.phone), email: text(contact.email), address: text(contact.address) },
    formEndpoint: text(root.formEndpoint),
    launch: {
      at: text(launch.at),
      gate: Boolean(launch.gate),
      style: LAUNCH_STYLES.find((style) => style === launch.style) ?? DEFAULT_CONFIG.launch.style,
      sound: launch.sound !== false,
      showUntil: text(launch.showUntil),
    },
    siteUrl: (text(root.siteUrl) || DEFAULT_SITE_URL).replace(/\/+$/, ""),
  };
}

let cached: SiteConfig | undefined;

/** The settings in effect in this browser. config.js has always run before the app asks. */
export function getSiteConfig(): SiteConfig {
  cached ??= readSiteConfig(window.TWC);
  return cached;
}
