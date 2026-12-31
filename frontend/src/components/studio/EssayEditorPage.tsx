import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Container } from "@/components/common/Container";
import type { Answer, StudioApi } from "@/services/studioApi";
import type { Blog } from "@/types/blog";
import { EssayEditor } from "./EssayEditor";
import { Notice } from "./Notice";
import { BAR_ICON, StudioBar } from "./StudioBar";
import { StudioPaper } from "./StudioPaper";

interface EssayEditorPageProps {
  /** Null for a new essay. */
  readonly id: number | null;
  readonly preview: boolean;
  readonly api: StudioApi;
  readonly onClose: () => void;
  readonly onSignOut: () => void;
}

/** Loads the essay, and then opens it in the editor. */
export function EssayEditorPage({ id, preview, api, onClose, onSignOut }: EssayEditorPageProps) {
  const [answer, setAnswer] = useState<Answer<Blog> | null>(null);
  const blog = answer?.ok ? answer.data : null;
  const loaded = blog !== null;

  useEffect(() => {
    // Signing in again gives a new `api`. The essay in the editor may have changes by then, so it is not loaded again.
    if (id === null || loaded) return;
    let current = true;
    void api.get(id).then((next) => {
      if (current) setAnswer(next);
    });
    return () => {
      current = false;
    };
  }, [api, id, loaded]);

  if (id === null || loaded) {
    return <EssayEditor blog={blog} startWithPreview={preview} api={api} onClose={onClose} onSignOut={onSignOut} />;
  }
  return (
    <>
      <StudioBar lead={<BackButton onClick={onClose} />} onSignOut={onSignOut} />
      <StudioPaper busy={answer === null}>
        <Container className="py-10">
          {answer && !answer.ok ? (
            <div className="grid justify-items-start gap-4">
              <Notice message={answer.message} />
              <button type="button" className={buttonStyles("paper", "compact")} onClick={onClose}>
                Back to all essays
              </button>
            </div>
          ) : (
            <p className="text-slate">Opening the essay…</p>
          )}
        </Container>
      </StudioPaper>
    </>
  );
}

export function BackButton({ onClick }: { readonly onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={buttonStyles("quiet", "bar", "-ml-2")}>
      <ArrowLeft aria-hidden="true" className={BAR_ICON} />
      <span>
        <span className="upto-430:sr-only">All </span>essays
      </span>
    </button>
  );
}
