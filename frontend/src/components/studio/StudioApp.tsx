import { useMemo, useState } from "react";
import { ToastProvider } from "@/components/layout/ToastProvider";
import { createStudioApi } from "@/services/studioApi";
import { keepSession, readSession, type StudioSession } from "@/services/studioSession";
import { Dashboard } from "./Dashboard";
import { EssayEditorPage } from "./EssayEditorPage";
import { SignIn } from "./SignIn";

/** What is open: the list of essays, or one essay; a new one has no number yet. */
type View = null | { readonly id: number | null; readonly preview: boolean };

/** The studio: signing in, the list of essays, and the editor. */
export default function StudioApp() {
  const [session, setSession] = useState(readSession);
  const [expired, setExpired] = useState(false);
  const [view, setView] = useState<View>(null);

  const change = (next: StudioSession | null) => {
    keepSession(next);
    setSession(next);
  };

  const token = session?.token ?? "";
  const api = useMemo(
    () =>
      createStudioApi(token, () => {
        keepSession(null);
        setSession(null);
        setExpired(true);
      }),
    [token],
  );
  const showList = () => {
    setView(null);
  };
  /** Closes the essay as well: the next person to sign in here may be someone else. */
  const signOut = () => {
    setView(null);
    setExpired(false);
    change(null);
  };

  return (
    <ToastProvider>
      {session ? null : (
        <SignIn
          reason={expired ? "Your session has ended. Sign in again to continue; an essay you had open is kept." : null}
          onSignedIn={(next) => {
            change(next);
            setExpired(false);
          }}
        />
      )}
      {/* An open essay stays where it is while its author signs in again, so nothing that was typed is lost. */}
      {view ? (
        <div hidden={!session}>
          <EssayEditorPage
            key={view.id ?? "new"}
            id={view.id}
            preview={view.preview}
            api={api}
            onClose={showList}
            onSignOut={signOut}
          />
        </div>
      ) : session ? (
        <Dashboard
          name={session.displayName}
          api={api}
          onOpen={(id, preview) => {
            setView({ id, preview });
          }}
          onSignOut={signOut}
        />
      ) : null}
    </ToastProvider>
  );
}
