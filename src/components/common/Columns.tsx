import type { ReactNode } from "react";
import type { Localized } from "@/types/content";
import { cn } from "@/utils/cn";
import { Bilingual, BilingualParagraph } from "./Bilingual";

const GRIDS = {
  2: "grid-cols-2 upto-700:grid-cols-1",
  3: "grid-cols-3 upto-860:grid-cols-1",
  4: "grid-cols-4 upto-860:grid-cols-2 upto-430:grid-cols-1",
} as const;

interface ColumnsProps {
  readonly count: keyof typeof GRIDS;
  readonly className?: string;
  readonly children: ReactNode;
}

/** Short pieces side by side, each under a gold line. */
export function Columns({ count, className, children }: ColumnsProps) {
  return <div className={cn("grid gap-7", GRIDS[count], className)}>{children}</div>;
}

const SIZES = { default: "text-[1.22rem]", large: "text-[1.3rem]" } as const;
const TONES = { default: "border-gold", warning: "border-alarm text-alarm-soft" } as const;

interface ColumnProps {
  readonly title: Localized;
  readonly size?: keyof typeof SIZES;
  /** "warning" for what goes wrong, or what is never done. */
  readonly tone?: keyof typeof TONES;
  readonly text?: Localized;
  readonly children?: ReactNode;
}

export function Column({ title, size = "default", tone = "default", text, children }: ColumnProps) {
  return (
    <div>
      <h3 className={cn("border-t-2 pt-3.5", SIZES[size], TONES[tone])}>
        <Bilingual text={title} />
      </h3>
      {text ? <BilingualParagraph text={text} className="mt-2 text-[0.98rem] text-mist" /> : null}
      {children}
    </div>
  );
}
