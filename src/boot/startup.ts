/**
 * Runs in the page head, before anything is painted (the build inlines it; see scripts/lib/pagePlugin.ts).
 * It sets the switches on <html> so the page never flashes the wrong language, the preview tags, or the
 * site itself when the countdown or launch film should cover it.
 */
import { getSiteConfig } from "@/config/siteConfig";
import { APP_READY_ATTRIBUTE, LAUNCH_OPEN_CLASS, PREVIEW_CLASS } from "@/constants/dom";
import { hasLaunchFilm, isHome, isWithin, movedSection, normalizePath, ROUTES } from "@/constants/routes";
import { applyLanguage, savedLanguage } from "@/services/language";
import { currentSituation } from "@/services/launchSituation";
import { decideLaunchMode, isClosedToVisitors } from "@/utils/launch";

/** If the app has not started by then, uncover the page rather than leave the visitor with a blank screen. */
const FAILSAFE_MS = 6000;

const html = document.documentElement;
const config = getSiteConfig();
const path = normalizePath(window.location.pathname);

html.classList.toggle(PREVIEW_CLASS, config.previewMode);

// The composer is a team tool in English only.
if (path !== ROUTES.composer) {
  applyLanguage(savedLanguage());
  const moved = isHome(path) ? movedSection(window.location.hash) : null;
  if (moved) {
    window.location.replace(moved);
  } else if (hasLaunchFilm(path)) {
    if (decideLaunchMode(currentSituation())) {
      html.classList.add(LAUNCH_OPEN_CLASS);
      setTimeout(() => {
        if (!html.hasAttribute(APP_READY_ATTRIBUTE)) html.classList.remove(LAUNCH_OPEN_CLASS);
      }, FAILSAFE_MS);
    }
  } else if (isWithin(path, ROUTES.essays) && isClosedToVisitors(config, Date.now())) {
    window.location.replace(ROUTES.home);
  }
}
