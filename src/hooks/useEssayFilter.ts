import { useSearchParams } from "react-router";
import type { SubjectId } from "@/constants/subjects";
import { subjectsOf } from "@/services/essays";
import type { EssaySummary } from "@/types/essay";

const PARAMETER = "subject";

/**
 * The essays page's subject filter. The choice is kept in the address (/blog/?subject=real-estate), so it can
 * be shared and is still there on the way back from an essay.
 */
export function useEssayFilter(essays: readonly EssaySummary[] | null) {
  const [parameters, setParameters] = useSearchParams();
  const subjects = subjectsOf(essays ?? []);
  const asked = parameters.get(PARAMETER);
  /** Null for all essays; also when the address names a subject that has none. */
  const selected = subjects.find((id) => id === asked) ?? null;

  return {
    subjects,
    selected,
    shown: selected ? (essays?.filter(({ subject }) => subject === selected) ?? null) : essays,
    choose: (subject: SubjectId | null) => {
      setParameters(
        (current) => {
          const next = new URLSearchParams(current);
          if (subject) next.set(PARAMETER, subject);
          else next.delete(PARAMETER);
          return next;
        },
        { replace: true },
      );
    },
  };
}
