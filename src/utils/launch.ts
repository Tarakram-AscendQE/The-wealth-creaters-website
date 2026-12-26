/** Decides whether a visitor sees the countdown, the launch film, or the site. */
import { LAUNCH_HASH } from "@/constants/routes";
import type { SiteConfig } from "@/types/config";

/**
 * countdown  before the launch moment
 * first      a visitor's first showing after the launch, remembered on the device
 * film       a replay
 * stage      the launch event's screen, which waits for a tap or a key
 */
export type LaunchMode = "countdown" | "first" | "film" | "stage";

export interface LaunchSituation {
  readonly config: SiteConfig;
  readonly hash: string;
  readonly now: number;
  /** This device has already shown the film. */
  readonly seen: boolean;
  readonly reducedMotion: boolean;
}

/** The end of the showUntil day, India time. An unreadable date sets no end. */
function lastShowing(showUntil: string): number {
  const end = /^\d{4}-\d\d-\d\d$/.test(showUntil) ? `${showUntil}T23:59:59+05:30` : showUntil;
  return Date.parse(end) || Infinity;
}

/** True while the countdown stands in front of the site. */
function isGated({ launch }: SiteConfig, now: number): boolean {
  return launch.gate && now < Date.parse(launch.at);
}

/** Before the launch, live visitors who open an essay address are sent to the countdown. */
export function isClosedToVisitors(config: SiteConfig, now: number): boolean {
  return isGated(config, now) && !config.previewMode;
}

export function decideLaunchMode({ config, hash, now, seen, reducedMotion }: LaunchSituation): LaunchMode | null {
  if (hash === LAUNCH_HASH.stage) return "stage";
  if (isGated(config, now) && !(config.previewMode && hash === LAUNCH_HASH.film)) return "countdown";
  if (hash === LAUNCH_HASH.film) return "film";
  const launched = now >= Date.parse(config.launch.at);
  const showing = launched && now < lastShowing(config.launch.showUntil);
  return showing && !seen && !reducedMotion ? "first" : null;
}

export interface TimeLeft {
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
}

export function timeLeft(milliseconds: number): TimeLeft {
  const total = Math.floor(Math.max(0, milliseconds) / 1000);
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
