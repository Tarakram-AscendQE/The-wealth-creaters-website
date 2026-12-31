import type { ReactNode } from "react";
import type { SectionId } from "@/constants/routes";
import type { SubjectId } from "@/constants/subjects";
import type { Localized } from "@/types/content";
import { cn } from "@/utils/cn";
import { Bilingual, BilingualParagraph } from "./Bilingual";
import { Container } from "./Container";

interface SectionProps {
  /** Only for sections that links point to. */
  readonly id?: SectionId | SubjectId;
  readonly children: ReactNode;
  readonly className?: string;
  readonly containerClassName?: string;
}

/** A band of a page. */
export function Section({ id, children, className, containerClassName }: SectionProps) {
  return (
    <section id={id} className={cn("border-t border-rule py-band", className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}

interface SectionHeaderProps {
  readonly title: Localized;
  readonly intro?: Localized | undefined;
  readonly titleClassName?: string;
}

export function SectionHeader({ title, intro, titleClassName }: SectionHeaderProps) {
  return (
    <>
      <h2 className={titleClassName}>
        <Bilingual text={title} />
      </h2>
      {intro ? <Lede text={intro} /> : null}
    </>
  );
}

export function Lede({ text, onPaper = false }: { readonly text: Localized; readonly onPaper?: boolean }) {
  return (
    <BilingualParagraph
      text={text}
      className={cn("mt-3.5 max-w-[60ch] text-[1.06rem]", onPaper ? "text-slate" : "text-mist")}
    />
  );
}
