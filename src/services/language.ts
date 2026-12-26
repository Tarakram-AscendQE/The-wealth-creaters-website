/**
 * The chosen language. It lives on <html data-lang>, where the styles read it: both languages are in
 * the page, and switching only changes which one is shown.
 */
import { STORAGE_KEYS } from "@/constants/dom";
import type { Language } from "@/types/content";
import { readStored, store } from "./storage";

export const DEFAULT_LANGUAGE: Language = "te";

const listeners = new Set<() => void>();

export function getLanguage(): Language {
  return document.documentElement.dataset.lang === "en" ? "en" : DEFAULT_LANGUAGE;
}

export function applyLanguage(language: Language): void {
  document.documentElement.dataset.lang = language;
  document.documentElement.lang = language;
}

export function setLanguage(language: Language): void {
  applyLanguage(language);
  store(STORAGE_KEYS.language, language);
  listeners.forEach((listener) => {
    listener();
  });
}

export function savedLanguage(): Language {
  return readStored(STORAGE_KEYS.language) === "en" ? "en" : DEFAULT_LANGUAGE;
}

export function subscribeToLanguage(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
