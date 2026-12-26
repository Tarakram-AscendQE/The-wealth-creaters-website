import { useSyncExternalStore } from "react";

const noSubscription = () => () => undefined;

/**
 * A value only the browser knows (settings, today's date). Prerendered HTML and the first render use
 * `prerendered`, so they match; the real value follows before the next paint.
 * `read` must return the same value each time it is called.
 */
export function useClientValue<T>(read: () => T, prerendered: T): T {
  return useSyncExternalStore(noSubscription, read, () => prerendered);
}
