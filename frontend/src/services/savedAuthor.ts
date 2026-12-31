import { STORAGE_KEYS } from "@/constants/dom";
import type { Localized } from "@/types/content";
import { readStored } from "./storage";

/** The author name last used on this device, or null. */
export function savedAuthor(): Localized | null {
  try {
    const saved: unknown = JSON.parse(readStored(STORAGE_KEYS.author) ?? "null");
    if (typeof saved !== "object" || saved === null) return null;
    const { te, en } = saved as Partial<Record<keyof Localized, unknown>>;
    return typeof te === "string" && typeof en === "string" ? { te, en } : null;
  } catch {
    return null;
  }
}
