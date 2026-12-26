import { getPublishedEssays } from "@/services/essays";
import type { EssaySummary } from "@/types/essay";
import { useClientValue } from "./useClientValue";

/** The essay list, newest first; null in prerendered HTML, before blog/posts.js has been read. */
export function usePublishedEssays(): readonly EssaySummary[] | null {
  return useClientValue<readonly EssaySummary[] | null>(getPublishedEssays, null);
}
