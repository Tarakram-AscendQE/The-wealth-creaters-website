import type { ReactNode } from "react";
import { BrandMark } from "@/components/icons/BrandMark";
import { SITE_NAME } from "@/constants/site";
import type { Language } from "@/types/content";
import { cn } from "@/utils/cn";

interface PictureCoverProps {
  readonly address: string;
  /** The picture is gone, so the card shows the heading in its place. */
  readonly onFail: () => void;
}

export function PictureCover({ address, onFail }: PictureCoverProps) {
  return (
    <img
      src={address}
      alt=""
      loading="lazy"
      className="aspect-video w-full bg-parchment object-cover"
      onError={onFail}
    />
  );
}

/** In the place of a cover picture: the heading, as <CoverText>. */
export function HeadingCover({ children }: { readonly children: ReactNode }) {
  return (
    <div className="flex aspect-video flex-col justify-between gap-3 bg-night px-5 pt-[18px] pb-4 text-ivory">
      {children}
      <p className="flex items-center gap-2 font-latin text-[0.95rem] leading-none text-haze">
        <BrandMark className="h-[24px] w-[20px] flex-none" />
        {SITE_NAME}
      </p>
    </div>
  );
}

/** Up to this many letters, a heading is set larger and still fits on three lines. */
const SHORT_HEADING: Readonly<Record<Language, number>> = { te: 56, en: 66 };

const FONTS: Readonly<Record<Language, string>> = {
  te: "font-telugu leading-[1.45] font-bold tracking-normal",
  en: "font-latin leading-[1.2] font-semibold tracking-[-0.01em]",
};

interface CoverTextProps {
  readonly text: string;
  readonly language: Language;
  readonly className?: string;
}

/** The words of a heading cover. Their size follows the width of the card. */
export function CoverText({ text, language, className }: CoverTextProps) {
  return (
    <span
      lang={language}
      className={cn(
        "text-balance [overflow-wrap:anywhere]",
        FONTS[language],
        text.length <= SHORT_HEADING[language] ? "line-clamp-3 text-[7.4cqi]" : "line-clamp-4 text-[5.5cqi]",
        className,
      )}
    >
      {text}
    </span>
  );
}
