/** The signed-in studio account. It lasts as long as the browser tab, and seven days at most. */
export interface StudioSession {
  readonly token: string;
  readonly displayName: string;
}

const KEY = "twc-studio";

export function readSession(): StudioSession | null {
  try {
    const saved: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null");
    if (typeof saved !== "object" || saved === null) return null;
    const { token, displayName } = saved as Partial<Record<keyof StudioSession, unknown>>;
    return typeof token === "string" && typeof displayName === "string" ? { token, displayName } : null;
  } catch {
    return null;
  }
}

export function keepSession(session: StudioSession | null): void {
  try {
    if (session) window.sessionStorage.setItem(KEY, JSON.stringify(session));
    else window.sessionStorage.removeItem(KEY);
  } catch {
    /* Without storage, the session lasts until the page is reloaded. */
  }
}
