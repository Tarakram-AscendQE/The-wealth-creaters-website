import type { ReactNode } from "react";
import type { Localized } from "@/types/content";
import { Bilingual } from "./Bilingual";
import { Container } from "./Container";
import { Lede } from "./Section";

interface PageHeadingProps {
  readonly title: Localized;
  readonly intro: Localized;
  /** Under the introduction, such as buttons. */
  readonly children?: ReactNode;
}

/** Title and introduction of a page other than the home page. */
export function PageHeading({ children, ...copy }: PageHeadingProps) {
  return (
    <Container className="pt-[clamp(40px,6vw,76px)] pb-[clamp(12px,2vw,24px)]">
      <PageTitle {...copy} />
      {children}
    </Container>
  );
}

interface PageTitleProps {
  readonly title: Localized;
  readonly intro: Localized;
  readonly onPaper?: boolean;
}

export function PageTitle({ title, intro, onPaper = false }: PageTitleProps) {
  return (
    <>
      <h1 className="text-[clamp(2.2rem,5vw,3.6rem)]">
        <Bilingual text={title} />
      </h1>
      <Lede text={intro} onPaper={onPaper} />
    </>
  );
}
