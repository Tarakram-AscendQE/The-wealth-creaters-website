/** The backend's API (backend/src/routes/api.ts), as the studio uses it. */
import type { Blog, BlogFields, BlogSummary, EssayWords } from "@/types/blog";
import type { Language } from "@/types/content";
import type { StudioSession } from "./studioSession";

export type Answer<T> =
  { readonly ok: true; readonly data: T } | { readonly ok: false; readonly status: number; readonly message: string };

const UNREACHABLE = "The server could not be reached. Check the connection and try again.";

async function request<T>(path: string, init: RequestInit = {}): Promise<Answer<T>> {
  try {
    const response = await fetch(`/api${path}`, init);
    const answer = (await response.json().catch(() => null)) as { message?: string; data?: T } | null;
    if (response.ok && answer) return { ok: true, data: answer.data as T };
    return { ok: false, status: response.status, message: answer?.message ?? UNREACHABLE };
  } catch {
    return { ok: false, status: 0, message: UNREACHABLE };
  }
}

const json = (method: "POST" | "PUT", body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export function signIn(username: string, password: string): Promise<Answer<StudioSession>> {
  return request("/auth/login", json("POST", { username, password }));
}

export interface StudioApi {
  readonly list: () => Promise<Answer<readonly BlogSummary[]>>;
  readonly get: (id: number) => Promise<Answer<Blog>>;
  /** Adds an essay, or changes the one with this number. */
  readonly save: (id: number | null, essay: BlogFields) => Promise<Answer<Blog>>;
  readonly remove: (id: number) => Promise<Answer<unknown>>;
  /** Translates from the other language. Nothing is saved. */
  readonly translate: (words: EssayWords, to: Language) => Promise<Answer<EssayWords>>;
  readonly upload: (picture: Blob) => Promise<Answer<{ readonly url: string }>>;
}

/** The API for a signed-in account. `onSignedOut` runs when the server no longer accepts the session. */
export function createStudioApi(token: string, onSignedOut: () => void): StudioApi {
  const signedIn = async <T>(path: string, init: RequestInit = {}): Promise<Answer<T>> => {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${token}`);
    const answer = await request<T>(path, { ...init, headers });
    if (!answer.ok && answer.status === 401) onSignedOut();
    return answer;
  };
  return {
    list: () => signedIn("/blogs"),
    get: (id) => signedIn(`/blogs/${id}`),
    save: (id, essay) =>
      id === null ? signedIn("/blogs", json("POST", essay)) : signedIn(`/blogs/${id}`, json("PUT", essay)),
    remove: (id) => signedIn(`/blogs/${id}`, { method: "DELETE" }),
    translate: (words, to) => signedIn("/translate", json("POST", { ...words, to })),
    upload: (picture) => {
      const body = new FormData();
      body.append("image", picture, "picture");
      return signedIn("/upload", { method: "POST", body });
    },
  };
}
