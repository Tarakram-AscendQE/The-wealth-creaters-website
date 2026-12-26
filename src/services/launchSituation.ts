import { getSiteConfig } from "@/config/siteConfig";
import { STORAGE_KEYS } from "@/constants/dom";
import type { LaunchSituation } from "@/utils/launch";
import { readStored } from "./storage";

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** What decideLaunchMode needs to know about this visitor, right now. */
export function currentSituation(): LaunchSituation {
  return {
    config: getSiteConfig(),
    hash: window.location.hash,
    now: Date.now(),
    seen: readStored(STORAGE_KEYS.launchSeen) === "1",
    reducedMotion: prefersReducedMotion(),
  };
}
