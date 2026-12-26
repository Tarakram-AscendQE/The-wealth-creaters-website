import { Fragment } from "react";
import { parseEssay, type EssayBlock } from "@/utils/essayMarkup";

export type EssayBodyStyles = Readonly<Record<EssayBlock["type"] | "quoteText", string>>;

interface EssayBodyProps {
  /** Text with the composer's writing rules. */
  readonly text: string;
  readonly styles: EssayBodyStyles;
}

export function EssayBody({ text, styles }: EssayBodyProps) {
  return parseEssay(text).map((block, index) => {
    const lines = <Lines lines={block.lines} />;
    switch (block.type) {
      case "heading":
        return (
          <h2 key={index} className={styles.heading}>
            {lines}
          </h2>
        );
      case "quote":
        return (
          <blockquote key={index} className={styles.quote}>
            <p className={styles.quoteText}>{lines}</p>
          </blockquote>
        );
      case "paragraph":
        return (
          <p key={index} className={styles.paragraph}>
            {lines}
          </p>
        );
    }
  });
}

function Lines({ lines }: { readonly lines: readonly string[] }) {
  return lines.map((line, index) => (
    <Fragment key={index}>
      {index > 0 ? <br /> : null}
      {line}
    </Fragment>
  ));
}
