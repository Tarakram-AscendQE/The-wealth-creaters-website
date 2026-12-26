import { useLayoutEffect, useRef } from "react";
import { NavigationType, useLocation, useNavigationType } from "react-router";
import { useClientValue } from "./useClientValue";

/** Scrolls at once, although the site otherwise scrolls smoothly. */
function jump(top: number): void {
  window.scrollTo({ top, behavior: "instant" });
}

/** False on a reload or a return from another site, where the browser restores the position itself. */
function isFreshVisit(): boolean {
  const [entry] = performance.getEntriesByType("navigation");
  return entry instanceof PerformanceNavigationTiming && entry.type === "navigate";
}

/**
 * Restores what a full page load does: a new page starts at the top and glides to the #section its link
 * names, if any, and Back and Forward return to where the visitor was.
 */
export function useNavigationScroll(): void {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  /** True from the render that includes browser-only content, such as the essay list. */
  const complete = useClientValue(() => true, false);
  const positions = useRef(new Map<string, number>());
  const shown = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!complete) return;
    const previous = shown.current;
    shown.current = pathname;
    if (previous === pathname) {
      // Within a page the browser scrolls to the #section itself, and choosing a filter leaves the page where it
      // is. The new address starts from here, for a later Back.
      positions.current.set(key, window.scrollY);
      return;
    }

    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (previous === null) {
      if (isFreshVisit()) target?.scrollIntoView();
      return;
    }
    const saved = navigationType === NavigationType.Pop ? positions.current.get(key) : undefined;
    jump(saved ?? 0);
    if (saved === undefined) target?.scrollIntoView();
  }, [complete, pathname, hash, key, navigationType]);

  // Remember how far down each visited page was scrolled.
  useLayoutEffect(() => {
    const saved = positions.current;
    const remember = () => {
      saved.set(key, window.scrollY);
    };
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      window.removeEventListener("scroll", remember);
    };
  }, [key]);
}
