import type { Localized } from "@/types/content";
import { cn } from "@/utils/cn";

/** Copy inside a heading, link, or label. Both languages are in the page; the styles show one. */
export function Bilingual({ text }: { readonly text: Localized }) {
  return (
    <>
      <span className="te-only" lang="te">
        {text.te}
      </span>
      <span className="en-only" lang="en">
        {text.en}
      </span>
    </>
  );
}

/** A paragraph of copy. */
export function BilingualParagraph({ text, className }: { readonly text: Localized; readonly className?: string }) {
  return (
    <>
      <p className={cn("te-only", className)} lang="te">
        {text.te}
      </p>
      <p className={cn("en-only", className)} lang="en">
        {text.en}
      </p>
    </>
  );
}
