import { useState } from "react";
import { useSearchParams } from "react-router";
import type { SubjectId } from "@/constants/subjects";
import { searchEssays, subjectsOf } from "@/services/essays";
import type { EssaySummary } from "@/types/essay";

const PARAMETERS = { subject: "subject", search: "q", page: "page" } as const;
const PER_PAGE = 6;

/**
 * The essays page's subject filter, search and page number. They are kept in the address
 * (/blog/?subject=real-estate&q=gold&page=2), so a list can be shared and is still there on the way back from an essay.
 */
export function useEssayFilter(essays: readonly EssaySummary[] | null) {
  const [parameters, setParameters] = useSearchParams();
  // Kept here as well: the address is updated a moment later, which would disturb typing in Telugu.
  const [search, setSearch] = useState(() => parameters.get(PARAMETERS.search) ?? "");

  const subjects = subjectsOf(essays ?? []);
  const asked = parameters.get(PARAMETERS.subject);
  /** Null for all essays; also when the address names a subject that has none. */
  const selected = subjects.find((id) => id === asked) ?? null;

  const found = essays
    ? searchEssays(selected ? essays.filter(({ subject }) => subject === selected) : essays, search)
    : null;
  const pages = Math.max(1, Math.ceil((found?.length ?? 0) / PER_PAGE));
  const page = Math.min(Math.max(1, Math.floor(Number(parameters.get(PARAMETERS.page))) || 1), pages);

  const update = (changes: Partial<Record<keyof typeof PARAMETERS, string | null>>, replace = true) => {
    setParameters(
      (current) => {
        const next = new URLSearchParams(current);
        // Another choice starts at its first page.
        next.delete(PARAMETERS.page);
        for (const [name, value] of Object.entries(changes)) {
          const parameter = PARAMETERS[name as keyof typeof PARAMETERS];
          if (value) next.set(parameter, value);
          else next.delete(parameter);
        }
        return next;
      },
      { replace, preventScrollReset: true },
    );
  };

  return {
    subjects,
    selected,
    search,
    page,
    pages,
    /** How many essays match. */
    count: found?.length ?? 0,
    /** The essays on this page. */
    shown: found?.slice((page - 1) * PER_PAGE, page * PER_PAGE) ?? null,
    choose: (subject: SubjectId | null) => {
      update({ subject });
    },
    find: (typed: string) => {
      setSearch(typed);
      update({ search: typed.trim() });
    },
    turnTo: (next: number) => {
      update({ page: next > 1 ? String(next) : null }, false);
    },
    showAll: () => {
      setSearch("");
      update({ search: null, subject: null });
    },
  };
}
