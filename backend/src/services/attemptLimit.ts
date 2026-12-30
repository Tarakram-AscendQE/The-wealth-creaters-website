/** Slows down password guessing: after too many failures, the same name from the same address has to wait. */
export interface AttemptLimit {
  isBlocked(key: string): boolean;
  fail(key: string): void;
  succeed(key: string): void;
}

const MAX_KEYS = 10_000;

export function createAttemptLimit(max: number, windowMs: number, now: () => number = Date.now): AttemptLimit {
  const failures = new Map<string, { count: number; until: number }>();
  const current = (key: string) => {
    const entry = failures.get(key);
    if (entry && entry.until <= now()) failures.delete(key);
    return failures.get(key);
  };
  return {
    isBlocked: (key) => (current(key)?.count ?? 0) >= max,
    fail(key) {
      const entry = current(key);
      if (entry) entry.count++;
      else {
        const oldest = failures.size >= MAX_KEYS ? failures.keys().next().value : undefined;
        if (oldest !== undefined) failures.delete(oldest);
        failures.set(key, { count: 1, until: now() + windowMs });
      }
    },
    succeed: (key) => void failures.delete(key),
  };
}
