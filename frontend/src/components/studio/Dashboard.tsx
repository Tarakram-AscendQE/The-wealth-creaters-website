import { ExternalLink, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Container } from "@/components/common/Container";
import { Pagination } from "@/components/common/Pagination";
import { EssaySearch } from "@/components/essays/EssaySearch";
import { essayPath } from "@/constants/routes";
import { SUBJECT_NAMES } from "@/constants/subjects";
import { useToast } from "@/hooks/useToast";
import { summaryOfBlog } from "@/services/blogEssays";
import { searchEssays } from "@/services/essays";
import type { Answer, StudioApi } from "@/services/studioApi";
import type { BlogSummary } from "@/types/blog";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/date";
import { ConfirmDialog } from "./ConfirmDialog";
import { Notice } from "./Notice";
import { StudioBar } from "./StudioBar";

const PER_PAGE = 10;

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
      <main>
        <Container className="pt-10 pb-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-latin text-[clamp(1.9rem,4vw,2.5rem)]">Essays</h1>
            {newEssay}
          </div>
          <p className="mt-1.5 text-mist">What you publish here is on the website straight away.</p>
          {essays.length > 0 ? (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <EssaySearch
                value={search}
                onChange={(typed) => {
                  setSearch(typed);
                  setAsked(1);
                }}
              />
              <p role="status" className="text-[0.95rem] text-mist">
                {found.length === 1 ? "1 essay" : `${found.length} essays`}
              </p>
            </div>
          ) : null}

          <div className="mt-5" aria-busy={answer === null}>
            {answer === null ? <Skeleton /> : null}
            {answer && !answer.ok ? (
              <div className="grid justify-items-start gap-4 pt-3">
                <Notice message={answer.message} />
                <button
                  type="button"
                  className={buttonStyles("outline", "compact")}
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
                  className={buttonStyles("outline", "compact")}
                  onClick={() => {
                    setSearch("");
                  }}
                >
                  Show all essays
                </button>
              </Empty>
            ) : null}
            {found.length > 0 ? (
              <ul className="border-t border-rule">
                {found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((essay) => (
                  <EssayRow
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
            <Pagination page={page} pages={pages} onTurn={setAsked} className="mt-7" />
          </div>
        </Container>
      </main>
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
            <b lang="te" className="text-ivory">
              {toDelete.title}
            </b>{" "}
            will be taken off the website, with the pictures uploaded for it. This cannot be undone.
          </p>
        </ConfirmDialog>
      ) : null}
    </>
  );
}

interface EssayRowProps {
  readonly essay: BlogSummary;
  readonly onEdit: () => void;
  readonly onPreview: () => void;
  readonly onDelete: () => void;
}

const ACTION =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border-0 bg-transparent px-2.5 font-body text-[0.92rem] leading-none font-semibold no-underline transition-[background,color] duration-180";

function EssayRow({ essay, onEdit, onPreview, onDelete }: EssayRowProps) {
  const { subject } = summaryOfBlog(essay);
  const details = [subject ? SUBJECT_NAMES[subject].en : "No subject", formatDate(essay.published_on).en];
  const name = essay.title_en || essay.title;
  return (
    <li className="flex items-center gap-x-5 gap-y-2 border-b border-rule py-4 upto-700:flex-wrap">
      {essay.cover_image_url ? (
        <img
          src={essay.cover_image_url}
          alt=""
          loading="lazy"
          className="aspect-[3/2] w-[108px] flex-none rounded-[4px] bg-indigo object-cover upto-430:hidden"
        />
      ) : null}
      <div className="min-w-0 flex-1 upto-700:min-w-[60%]">
        <h2 lang="te" className="font-telugu text-[1.18rem] !leading-[1.5] tracking-normal">
          {essay.title}
        </h2>
        {essay.title_en ? <p className="text-haze">{essay.title_en}</p> : null}
        <p className="mt-0.5 text-[0.9rem] text-mist">
          {details.join(" · ")}
          {essay.has_english ? null : <Tag>No English yet</Tag>}
          {essay.is_sample ? <Tag>Sample</Tag> : null}
        </p>
      </div>
      <div className="-ml-2.5 flex flex-none items-center">
        <button
          type="button"
          className={cn(ACTION, "text-gold hover:bg-glow")}
          aria-label={`Edit ${name}`}
          onClick={onEdit}
        >
          <Pencil aria-hidden="true" className="-mt-1 size-[17px]" />
          Edit
        </button>
        <button
          type="button"
          className={cn(ACTION, "text-haze hover:bg-glow")}
          aria-label={`Preview ${name}`}
          onClick={onPreview}
        >
          <Eye aria-hidden="true" className="-mt-1 size-[17px]" />
          Preview
        </button>
        <a
          href={essayPath(essay.slug)}
          target="_blank"
          rel="noopener"
          className={cn(ACTION, "text-haze hover:bg-glow")}
          aria-label={`Open ${name} on the website`}
          title="Open on the website"
        >
          <ExternalLink aria-hidden="true" className="-mt-1 size-[17px]" />
        </a>
        <button
          type="button"
          className={cn(ACTION, "text-alarm-soft hover:bg-alarm-deep")}
          aria-label={`Delete ${name}`}
          title="Delete"
          onClick={onDelete}
        >
          <Trash2 aria-hidden="true" className="-mt-1 size-[17px]" />
        </button>
      </div>
    </li>
  );
}

function Tag({ children }: { readonly children: string }) {
  return (
    <span className="ml-2.5 inline-block rounded-[3px] border border-rule px-2 text-[0.8rem] leading-[1.6] text-sun">
      {children}
    </span>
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
    <div className="border-t border-rule py-9">
      <h2 className="font-latin text-[1.4rem]">{title}</h2>
      <p className="mt-1 mb-5 text-mist">{text}</p>
      {children}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="border-t border-rule">
      <span className="sr-only">Loading the essays…</span>
      {[0, 1, 2, 3].map((row) => (
        <div key={row} aria-hidden="true" className="border-b border-rule py-5">
          <div className="h-5 w-[min(420px,70%)] rounded-[3px] bg-track" />
          <div className="mt-3 h-3.5 w-[min(240px,45%)] rounded-[3px] bg-today" />
        </div>
      ))}
    </div>
  );
}
