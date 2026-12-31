import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Container } from "@/components/common/Container";
import { BrandMark } from "@/components/icons/BrandMark";
import { ROUTES } from "@/constants/routes";
import { SITE_NAME, SITE_SHORT_NAME } from "@/constants/site";
import { cn } from "@/utils/cn";

/** Icons in the bar, level with the letters beside them. */
export const BAR_ICON = "-mt-1.5 size-[18px] flex-none";

interface StudioBarProps {
  /** After the logo, such as the way back to the list. */
  readonly lead?: ReactNode;
  /** At the right end. */
  readonly children?: ReactNode;
  /** Puts "Sign out" at the very end, for someone who is signed in. */
  readonly onSignOut?: () => void;
}

/** The top of every studio page, in the style of the site's header. */
export function StudioBar({ lead, children, onSignOut }: StudioBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-[rgba(5,15,46,.94)] backdrop-blur-[10px]">
      <Container className="flex min-h-[68px] flex-wrap items-center gap-x-5 gap-y-2 py-2 upto-430:gap-x-3">
        {/* A full page load, which brings back the reader's own language. */}
        <a href={ROUTES.home} aria-label={`${SITE_NAME}, website`} className="flex items-center gap-3 no-underline">
          <BrandMark className="h-[42px] w-[35px] flex-none" />
          <b
            className={cn(
              "pt-1 font-latin text-[1.35rem] leading-none font-bold whitespace-nowrap",
              lead ? "upto-1140:sr-only" : "upto-430:sr-only",
            )}
          >
            {SITE_SHORT_NAME} Studio
          </b>
        </a>
        {lead}
        <div className="ml-auto flex items-center gap-2.5 upto-430:gap-2">
          {children}
          {onSignOut ? (
            <>
              <span aria-hidden="true" className="mx-1 h-6 w-px bg-ivory/25 upto-430:hidden" />
              <button type="button" title="Sign out" className={buttonStyles("soft", "bar")} onClick={onSignOut}>
                <LogOut aria-hidden="true" className={BAR_ICON} />
                <span className={lead ? "upto-700:sr-only" : undefined}>Sign out</span>
              </button>
            </>
          ) : null}
        </div>
      </Container>
    </header>
  );
}
