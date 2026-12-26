import { useSyncExternalStore } from "react";
import { DEFAULT_LANGUAGE, getLanguage, subscribeToLanguage } from "@/services/language";
import type { Language } from "@/types/content";

/** For text that exists in one language at a time (menus, messages). Most copy uses <Bilingual> instead. */
export function useLanguage(): Language {
  return useSyncExternalStore(subscribeToLanguage, getLanguage, () => DEFAULT_LANGUAGE);
}
