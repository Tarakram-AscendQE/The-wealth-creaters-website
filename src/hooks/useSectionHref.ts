import { useCallback } from "react";
import { useLocation } from "react-router";
import { isHome } from "@/constants/routes";

/** Address of a home-page section (or of #launch): a plain #fragment on the home page itself. */
export function useSectionHref(): (fragment: string) => string {
  const onHome = isHome(useLocation().pathname);
  return useCallback(
    (fragment) => {
      const hash = fragment.startsWith("#") ? fragment : `#${fragment}`;
      return onHome ? hash : `/${hash}`;
    },
    [onHome],
  );
}
