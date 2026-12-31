import type { ReactNode } from "react";

/** The page under the studio's bar, on the paper that essays are read on. */
export function StudioPaper({ children, busy = false }: { readonly children: ReactNode; readonly busy?: boolean }) {
  return (
    <main
      aria-busy={busy}
      className="min-h-[calc(100dvh-69px)] bg-paper pt-px text-ink [color-scheme:light] [--tone-focus:var(--color-ink)] selection:bg-gold selection:text-ink"
    >
      {children}
    </main>
  );
}
