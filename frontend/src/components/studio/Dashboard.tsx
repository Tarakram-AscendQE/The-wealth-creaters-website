import { Plus } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Container } from "@/components/common/Container";
import { Pagination } from "@/components/common/Pagination";
import { SearchBox } from "@/components/common/SearchBox";
import { CARD_GRID } from "@/components/essays/essayCardStyles";
import { useToast } from "@/hooks/useToast";
import { studioHeading, summaryOfBlog } from "@/services/blogEssays";
import { searchEssays } from "@/services/essays";
import type { Answer, StudioApi } from "@/services/studioApi";
import type { BlogSummary } from "@/types/blog";
import { ConfirmDialog } from "./ConfirmDialog";
import { EssayCard, EssayCardSkeleton } from "./EssayCard";
import { Notice } from "./Notice";
import { StudioBar } from "./StudioBar";
import { StudioPaper } from "./StudioPaper";

/** Fills the last row with three cards side by side, and with two. */
const PER_PAGE = 6;

interface DashboardProps {
  readonly name: string;
  readonly api: StudioApi;
  readonly onOpen: (id: number | null, preview: boolean) => void;
  readonly onSignOut: () => void;
}

/** Every essay, newest first. */
export function Dashboard({ name, api, onOpen, onSignOut }: DashboardProps) {
  const showToast = useToast();
  const [answer, setAnswer] = useState<Answer<readonly BlogSummary[]> | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [asked, setAsked] = useState(1);
  const [toDelete, setToDelete] = useState<BlogSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let current = true;
    void api.list().then((next) => {
      if (current) setAnswer(next);
    });
    return () => {
      current = false;
    };
  }, [api, attempt]);

  const essays = answer?.ok ? answer.data : [];
  const matching = new Set(searchEssays(essays.map(summaryOfBlog), search).map(({ slug }) => slug));
  const found = essays.filter(({ slug }) => matching.has(slug));
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(asked, pages);

  const turnTo = (next: number) => {
    setAsked(next);
    window.scrollTo({ top: 0 });
  };

  const remove = async (essay: BlogSummary) => {
    setDeleting(true);
    const result = await api.remove(essay.blog_id);
    setDeleting(false);
    setToDelete(null);
    // Already deleted by someone else is as good as deleted.
    if (result.ok || result.status === 404) {
      setAnswer({ ok: true, data: essays.filter(({ blog_id }) => blog_id !== essay.blog_id) });
      showToast("The essay is deleted.");
    } else {
      showToast(result.message);
    }
  };

  const newEssay = (
    <button
      type="button"
      className={buttonStyles("solid", "compact")}
      onClick={() => {
        onOpen(null, false);
      }}
    >
      <Plus aria-hidden="true" className="-mt-1 size-5" />
      New essay
    </button>
  );

  return (
    <>
      <StudioBar>
        <span className="text-[0.95rem] text-mist upto-430:hidden">{name}</span>
        <button type="button" className={buttonStyles("outline", "compact")} onClick={onSignOut}>
          Sign out
        </button>
      </StudioBar>
      <StudioPaper>
        <Container className="pt-10 pb-24">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div>
              <h1 className="font-latin text-[clamp(2rem,4vw,2.6rem)] leading-[1.15] font-semibold tracking-[-0.01em]">
                Essays
              </h1>
              <p className="mt-1.5 leading-[1.6] text-pretty text-slate">
                What you publish here is on the website straight away.
              </p>
            </div>
            {newEssay}
          </div>
          {answer === null || essays.length > 0 ? (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <SearchBox
                label="Search the essays"
                clearLabel="Clear the search"
                placeholder="Search by title, summary or subject"
                className="w-[340px]"
                value={search}
                onChange={(typed) => {
                  setSearch(typed);
                  setAsked(1);
                }}
              />
              <p role="status" className="text-[0.95rem] text-slate">
                {answer === null ? "" : found.length === 1 ? "1 essay" : `${found.length} essays`}
              </p>
            </div>
          ) : null}

          <div className="mt-5" aria-busy={answer === null}>
            {answer === null ? (
              <>
                <p className="sr-only">Loading the essays…</p>
                <ul className={CARD_GRID}>
                  {[0, 1, 2].map((card) => (
                    <EssayCardSkeleton key={card} />
                  ))}
                </ul>
              </>
            ) : null}
            {answer && !answer.ok ? (
              <div className="grid justify-items-start gap-4 pt-3">
                <Notice message={answer.message} />
                <button
                  type="button"
                  className={buttonStyles("paper", "compact")}
                  onClick={() => {
                    setAnswer(null);
                    setAttempt(attempt + 1);
                  }}
                >
                  Try again
                </button>
              </div>
            ) : null}
            {answer?.ok && essays.length === 0 ? (
              <Empty title="No essays yet" text="Write the first one. It appears on the Essays page as you publish it.">
                {newEssay}
              </Empty>
            ) : null}
            {essays.length > 0 && found.length === 0 ? (
              <Empty title="No essay matches this" text="Search for a word from the title, the summary or the author.">
                <button
                  type="button"
                  className={buttonStyles("paper", "compact")}
                  onClick={() => {
                    setSearch("");
                  }}
                >
                  Show all essays
                </button>
              </Empty>
            ) : null}
            {found.length > 0 ? (
              <ul className={CARD_GRID}>
                {found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((essay) => (
                  <EssayCard
                    key={essay.blog_id}
                    essay={essay}
                    onEdit={() => {
                      onOpen(essay.blog_id, false);
                    }}
                    onPreview={() => {
                      onOpen(essay.blog_id, true);
                    }}
                    onDelete={() => {
                      setToDelete(essay);
                    }}
                  />
                ))}
              </ul>
            ) : null}
            <Pagination page={page} pages={pages} onTurn={turnTo} className="mt-7" />
          </div>
        </Container>
      </StudioPaper>
      {toDelete ? (
        <ConfirmDialog
          title="Delete this essay?"
          confirm={deleting ? "Deleting…" : "Delete the essay"}
          cancel="Keep it"
          busy={deleting}
          onConfirm={() => {
            void remove(toDelete);
          }}
          onCancel={() => {
            setToDelete(null);
          }}
        >
          <p>
            <b lang={studioHeading(toDelete).language} className="text-ivory">
              {studioHeading(toDelete).title}
            </b>{" "}
            will be taken off the website, with the pictures uploaded for it. This cannot be undone.
          </p>
        </ConfirmDialog>
      ) : null}
    </>
  );
}

function Empty({
  title,
  text,
  children,
}: {
  readonly title: string;
  readonly text: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="border-t border-ink-rule py-9">
      <h2 className="font-latin text-[1.4rem] leading-[1.25] font-semibold">{title}</h2>
      <p className="mt-1 mb-5 text-slate">{text}</p>
      {children}
    </div>
  );
}
