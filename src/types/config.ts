import type { Channel } from "./content";

export type LaunchStyle = "lamp" | "bell" | "sunrise";

export interface LaunchConfig {
  /** The launch moment as an ISO date-time; empty when there is none. */
  readonly at: string;
  /** Show a countdown instead of the site before `at`. */
  readonly gate: boolean;
  readonly style: LaunchStyle;
  readonly sound: boolean;
  /** Last day (YYYY-MM-DD, India time) on which first-time visitors see the film. */
  readonly showUntil: string;
}

/** Settings from public/assets/config.js, which can be edited on the host without a rebuild. */
export interface SiteConfig {
  readonly previewMode: boolean;
  readonly links: Readonly<Record<Channel, string>>;
  readonly contact: { readonly phone: string; readonly email: string; readonly address: string };
  readonly formEndpoint: string;
  readonly launch: LaunchConfig;
  /** Public origin of the site, without a trailing slash. */
  readonly siteUrl: string;
}
