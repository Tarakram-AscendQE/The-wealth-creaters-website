import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Container } from "@/components/common/Container";
import type { Answer, StudioApi } from "@/services/studioApi";
import type { Blog } from "@/types/blog";
import { EssayEditor } from "./EssayEditor";
import { Notice } from "./Notice";
import { StudioBar } from "./StudioBar";
import { StudioPaper } from "./StudioPaper";

interface EssayEditorPageProps {
  /** Null for a new essay. */
  readonly id: number | null;
  readonly preview: boolean;
  readonly api: StudioApi;
  readonly onClose: () => void;
}

/** Loads the essay, and then opens it in the editor. */
export function EssayEditorPage({ id, preview, api, onClose }: EssayEditorPageProps) {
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
    return <EssayEditor blog={blog} startWithPreview={preview} api={api} onClose={onClose} />;
  }
  return (
    <>
      <StudioBar lead={<BackButton onClick={onClose} />} />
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
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 border-0 bg-transparent px-1 font-body text-[0.95rem] font-semibold text-haze hover:text-ivory"
    >
      <ArrowLeft aria-hidden="true" className="-mt-1 size-[18px]" />
      <span>
        <span className="upto-430:sr-only">All </span>essays
      </span>
    </button>
  );
}
