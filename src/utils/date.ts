import type { Localized } from "@/types/content";

const MONTHS = [
  { te: "జనవరి", en: "January" },
  { te: "ఫిబ్రవరి", en: "February" },
  { te: "మార్చి", en: "March" },
  { te: "ఏప్రిల్", en: "April" },
  { te: "మే", en: "May" },
  { te: "జూన్", en: "June" },
  { te: "జూలై", en: "July" },
  { te: "ఆగస్టు", en: "August" },
  { te: "సెప్టెంబర్", en: "September" },
  { te: "అక్టోబర్", en: "October" },
  { te: "నవంబర్", en: "November" },
  { te: "డిసెంబర్", en: "December" },
] as const satisfies readonly Localized[];

/** "2026-12-27…" as "27 December 2026" in both languages; empty for anything that is not a date. */
export function formatDate(iso: string): Localized {
  const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso) ?? [];
  const name = MONTHS[Number(month) - 1];
  if (!year || !day || !name) return { te: "", en: "" };
  return { te: `${Number(day)} ${name.te} ${year}`, en: `${Number(day)} ${name.en} ${year}` };
}

/** Today in the visitor's own time zone, as YYYY-MM-DD. */
export function todayIso(now: Date = new Date()): string {
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}
