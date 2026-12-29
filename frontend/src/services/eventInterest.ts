import { SITE_DOMAIN } from "@/constants/site";
import type { Language } from "@/types/content";

export interface EventInterest {
  readonly name: string;
  /** Ten digits, no prefix. */
  readonly phone: string;
  /** City and interest are always sent in English. */
  readonly city: string;
  readonly interest: string;
  readonly language: Language;
}

/** Sends one JSON POST. Rejects unless the service answers with a 2xx status. */
export async function sendEventInterest(endpoint: string, interest: EventInterest): Promise<void> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ ...interest, consent: true, source: SITE_DOMAIN }),
  });
  if (!response.ok) throw new Error(`The form service answered with status ${response.status}.`);
}
