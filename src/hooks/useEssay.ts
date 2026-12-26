import { createContext, useContext, useEffect, useState } from "react";
import { fetchEssay, getLoadedEssay } from "@/services/essays";
import type { Essay } from "@/types/essay";

/** The essay that arrived inside the page's own HTML. */
export const EssayInPageContext = createContext<Essay | null>(null);

type EssayResult = { readonly status: "loading" | "missing" } | { readonly status: "ready"; readonly essay: Essay };

/** An essay by page name: from this page's HTML, from this visit, or loaded from the essay's own page. */
export function useEssay(slug: string | null): EssayResult {
  const inPage = useContext(EssayInPageContext);
  const [answer, setAnswer] = useState<{ readonly slug: string; readonly essay: Essay | null } | null>(null);

  const known = slug === null ? undefined : inPage?.slug === slug ? inPage : getLoadedEssay(slug);

  useEffect(() => {
    if (slug === null || known) return;
    const request = new AbortController();
    fetchEssay(slug, request.signal).then(
      (essay) => {
        setAnswer({ slug, essay });
      },
      () => {
        if (!request.signal.aborted) setAnswer({ slug, essay: null });
      },
    );
    return () => {
      request.abort();
    };
  }, [slug, known]);

  const essay = known ?? (answer?.slug === slug ? answer.essay : undefined);
  if (essay) return { status: "ready", essay };
  return { status: slug === null || essay === null ? "missing" : "loading" };
}
