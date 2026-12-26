import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router";
import { getSiteConfig, LAUNCH_STYLES } from "@/config/siteConfig";
import { isHome, LAUNCH_HASH, normalizePath, ROUTES } from "@/constants/routes";
import { INITIAL_LAUNCH_STATE, LaunchFilm, type LaunchState } from "@/services/launchFilm";
import { currentSituation } from "@/services/launchSituation";
import { decideLaunchMode, isClosedToVisitors } from "@/utils/launch";

/** Runs the countdown and launch film on the home page, and leaves every other page alone. */
export function useLaunchFilm(): { readonly film: LaunchFilm; readonly state: LaunchState } {
  const { pathname, search, hash, key } = useLocation();
  const navigate = useNavigate();
  const [film] = useState(() => new LaunchFilm());
  const state = useSyncExternalStore(film.subscribe, film.getState, () => INITIAL_LAUNCH_STATE);
  const onHome = isHome(pathname);
  const arrived = useRef(false);

  // Arriving on the home page decides what covers it. After that, only /#launch and /#stage open the film.
  useLayoutEffect(() => {
    if (!onHome) return;
    const arriving = !arrived.current;
    arrived.current = true;
    const mode = decideLaunchMode(currentSituation());
    if (mode && (arriving || mode === "film" || mode === "stage")) film.open(mode);
    else if (arriving) film.uncover();
  }, [film, onHome, hash, key]);

  // Before the launch, live visitors who follow a link to the essays come back to the countdown. The startup
  // script does the same when an essay address is opened directly.
  useLayoutEffect(() => {
    if (normalizePath(pathname).startsWith(ROUTES.essays) && isClosedToVisitors(getSiteConfig(), Date.now())) {
      void navigate(ROUTES.home, { replace: true });
    }
  }, [navigate, pathname]);

  // Leaving the home page, or the app going away.
  useEffect(() => {
    if (!onHome) return;
    return () => {
      arrived.current = false;
      film.uncover();
    };
  }, [film, onHome]);

  // Once the film is over, its address goes too, so a reload shows the site.
  useEffect(
    () =>
      film.whenClosed(() => {
        if (hash === LAUNCH_HASH.film || hash === LAUNCH_HASH.stage) {
          void navigate({ pathname, search }, { replace: true });
        }
      }),
    [film, navigate, pathname, search, hash],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { mode, playing } = film.getState();
      if (!mode) return;
      const { previewMode } = getSiteConfig();
      const counting = mode === "countdown";
      if (event.key === "Escape" && (!counting || previewMode)) {
        film.close("fade");
        return;
      }
      if (playing || counting) return;
      if (event.key === "Enter" || event.key === " ") {
        // Skip, the style buttons, and the language buttons do their own job.
        const control = event.target instanceof Element ? event.target.closest("button, a") : null;
        if (control && !control.hasAttribute("data-launch-start")) return;
        event.preventDefault();
        film.play(true);
        return;
      }
      const style = LAUNCH_STYLES[Number(event.key) - 1];
      if (style && (mode === "stage" || previewMode)) film.setStyle(style);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [film]);

  return { film, state };
}
