import type { ReactNode } from "react";
import { Container } from "@/components/common/Container";
import { BrandMark } from "@/components/icons/BrandMark";
import { ROUTES } from "@/constants/routes";
import { SITE_NAME, SITE_SHORT_NAME } from "@/constants/site";

interface StudioBarProps {
  /** After the logo, such as the way back to the list. */
  readonly lead?: ReactNode;
  /** At the right end. */
  readonly children?: ReactNode;
}

/** The top of every studio page, in the style of the site's header. */
export function StudioBar({ lead, children }: StudioBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-[rgba(5,15,46,.94)] backdrop-blur-[10px]">
      <Container className="flex min-h-[68px] flex-wrap items-center gap-x-5 gap-y-2 py-2 upto-430:gap-x-3">
        {/* A full page load, which brings back the reader's own language. */}
        <a href={ROUTES.home} aria-label={`${SITE_NAME}, website`} className="flex items-center gap-3 no-underline">
          <BrandMark className="h-[42px] w-[35px] flex-none" />
          <b className="font-latin text-[1.35rem] leading-none font-bold whitespace-nowrap upto-700:sr-only">
            {SITE_SHORT_NAME} Studio
          </b>
        </a>
        {lead}
        <div className="ml-auto flex items-center gap-3 upto-430:gap-2">{children}</div>
      </Container>
    </header>
  );
}
