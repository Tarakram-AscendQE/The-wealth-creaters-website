import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGINATION, pageNumber } from "@/content/essayPages";
import { cn } from "@/utils/cn";
import { visiblePages } from "@/utils/visiblePages";
import { Bilingual } from "./Bilingual";

interface PaginationProps {
  readonly page: number;
  readonly pages: number;
  readonly onTurn: (page: number) => void;
  readonly className?: string;
}

const BUTTON =
  "grid h-11 min-w-11 cursor-pointer place-items-center rounded-[4px] border border-ink-rule bg-transparent px-2 font-body text-[0.95rem] leading-none font-semibold text-ink transition-[background,color] duration-180 hover:bg-parchment disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent aria-[current]:border-gold aria-[current]:bg-gold aria-[current]:text-ink";

/** At the right, on the paper surface. Nothing when everything fits on one page. */
export function Pagination({ page, pages, onTurn, className }: PaginationProps) {
  if (pages <= 1) return null;
  const turn = (next: number) => () => {
    onTurn(next);
  };
  return (
    <nav className={cn("flex flex-wrap items-center justify-end gap-2", className)}>
      <span className="sr-only">
        <Bilingual text={PAGINATION.label} />
      </span>
      <button type="button" className={BUTTON} disabled={page === 1} onClick={turn(page - 1)}>
        <ChevronLeft aria-hidden="true" className="size-5" />
        <span className="sr-only">
          <Bilingual text={PAGINATION.previous} />
        </span>
      </button>
      {visiblePages(page, pages).map((number, index) =>
        number === null ? (
          <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-slate">
            …
          </span>
        ) : (
          <button
            key={number}
            type="button"
            className={BUTTON}
            aria-current={number === page ? "page" : undefined}
            onClick={turn(number)}
          >
            <span className="sr-only">
              <Bilingual text={pageNumber(number)} />
            </span>
            <span aria-hidden="true" className="pt-[5px]">
              {number}
            </span>
          </button>
        ),
      )}
      <button type="button" className={BUTTON} disabled={page === pages} onClick={turn(page + 1)}>
        <ChevronRight aria-hidden="true" className="size-5" />
        <span className="sr-only">
          <Bilingual text={PAGINATION.next} />
        </span>
      </button>
    </nav>
  );
}
