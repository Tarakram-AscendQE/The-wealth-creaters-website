import { ExternalLink, Eye, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { CoverText, HeadingCover, PictureCover } from "@/components/essays/EssayCardCover";
import { CARD, CARD_TITLE } from "@/components/essays/essayCardStyles";
import { essayPath } from "@/constants/routes";
import { SUBJECT_NAMES } from "@/constants/subjects";
import { studioHeading, summaryOfBlog } from "@/services/blogEssays";
import type { BlogSummary } from "@/types/blog";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/date";

const ACTION =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border-0 bg-transparent px-2 font-body text-[0.92rem] leading-none font-semibold text-ink no-underline transition-[background,color] duration-180 hover:bg-parchment focus-visible:outline-offset-[-3px]";
/** Stands above the area of Preview, which covers the whole card. */
const ABOVE = "relative z-1";
const ICON = "-mt-1 size-[17px] flex-none";

interface EssayCardProps {
  readonly essay: BlogSummary;
  readonly onEdit: () => void;
  readonly onPreview: () => void;
  readonly onDelete: () => void;
}

/** An essay in the studio's list, with what can be done with it. Pressing the card anywhere else previews it. */
export function EssayCard({ essay, onEdit, onPreview, onDelete }: EssayCardProps) {
  const [pictureFailed, setPictureFailed] = useState(false);
  const picture = pictureFailed ? null : essay.cover_image_url;
  const { subject } = summaryOfBlog(essay);
  const { title, language } = studioHeading(essay);
  return (
    <li className={cn(CARD, "relative transition-[border-color] duration-180 hover:border-bronze")}>
      {picture ? (
        <PictureCover
          address={picture}
          onFail={() => {
            setPictureFailed(true);
          }}
        />
      ) : (
        <HeadingCover>
          {/* The heading below says the same, so it is read out once. */}
          <p aria-hidden="true">
            <CoverText text={title} language={language} />
          </p>
        </HeadingCover>
      )}
      <div className="flex flex-1 flex-col px-5 pt-[18px]">
        <p className="flex min-h-6 flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.92rem] leading-[1.5] text-umber">
          {subject ? SUBJECT_NAMES[subject].en : "No subject"}
          {essay.has_english ? null : <Tag>No English yet</Tag>}
          {essay.is_sample ? <Tag>Sample</Tag> : null}
        </p>
        <h2 lang={language} className={cn("mt-1 [overflow-wrap:anywhere]", CARD_TITLE[language])}>
          {title}
        </h2>
        <p
          lang={essay.excerpt_en ? "en" : "te"}
          className="mt-2 mb-5 line-clamp-2 text-[1rem] leading-[1.55] [overflow-wrap:anywhere] text-slate"
        >
          {essay.excerpt_en || essay.excerpt}
        </p>
        <p className="mt-auto border-t border-ink-rule py-3 text-[0.9rem] leading-[1.5] text-slate">
          {essay.author_name_en || essay.author_name} · {formatDate(essay.published_on).en}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between border-t border-ink-rule px-3 py-1.5">
        <button type="button" className={cn(ACTION, ABOVE)} aria-label={`Edit ${title}`} onClick={onEdit}>
          <Pencil aria-hidden="true" className={ICON} />
          Edit
        </button>
        <button
          type="button"
          className={cn(ACTION, "after:absolute after:inset-0")}
          aria-label={`Preview ${title}`}
          onClick={onPreview}
        >
          <Eye aria-hidden="true" className={ICON} />
          Preview
        </button>
        <a
          href={essayPath(essay.slug)}
          target="_blank"
          rel="noopener"
          className={cn(ACTION, ABOVE)}
          aria-label={`Open ${title} on the website`}
          title="Open on the website"
        >
          <ExternalLink aria-hidden="true" className={ICON} />
        </a>
        <button
          type="button"
          className={cn(ACTION, ABOVE, "hover:bg-alarm-deep hover:text-alarm-soft")}
          aria-label={`Delete ${title}`}
          onClick={onDelete}
        >
          <Trash2 aria-hidden="true" className={ICON} />
          Delete
        </button>
      </div>
    </li>
  );
}

function Tag({ children }: { readonly children: string }) {
  return (
    <span className="rounded-[4px] bg-parchment px-2 pt-[3px] text-[0.82rem] leading-[1.35] text-ink">{children}</span>
  );
}

/** In the place of a card while the essays are loading. */
export function EssayCardSkeleton() {
  return (
    <li aria-hidden="true" className={CARD}>
      <div className="aspect-video bg-parchment" />
      <div className="px-5 pt-6 pb-[100px]">
        <div className="h-5 w-4/5 rounded-[3px] bg-parchment" />
        <div className="mt-4 h-3.5 w-full rounded-[3px] bg-parchment" />
        <div className="mt-2.5 h-3.5 w-3/5 rounded-[3px] bg-parchment" />
      </div>
    </li>
  );
}
