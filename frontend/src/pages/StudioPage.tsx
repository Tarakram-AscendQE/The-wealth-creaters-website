import { lazy, Suspense } from "react";
import { useClientValue } from "@/hooks/useClientValue";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { STUDIO_META } from "@/routes/pageMeta";

/** Loaded only here, so that readers never download the editor. */
const StudioApp = lazy(() => import("@/components/studio/StudioApp"));

/** The studio, where the team writes and publishes essays: in English, and not linked from the site. */
export default function StudioPage() {
  useDocumentHead(STUDIO_META);
  const inBrowser = useClientValue(() => true, false);
  const opening = (
    <main className="mx-auto w-[min(1180px,100%-40px)] py-24">
      <h1 className="font-latin text-[1.7rem]">Studio</h1>
      <p className="mt-2 text-mist">Opening…</p>
      <noscript>
        <p className="mt-2">The studio needs JavaScript.</p>
      </noscript>
    </main>
  );
  // Only the browser knows whether someone is signed in.
  return inBrowser ? (
    <Suspense fallback={opening}>
      <StudioApp />
    </Suspense>
  ) : (
    opening
  );
}
