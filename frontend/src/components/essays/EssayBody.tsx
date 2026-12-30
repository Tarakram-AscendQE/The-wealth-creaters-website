import type { ReactNode } from "react";
import type { RichMark, RichNode } from "@/types/blog";
import type { EssayText } from "@/types/essay";
import { isEmptyNode, safeImage, safeLink, toDocument } from "@/utils/essayDocument";
import type { EssayTextStyles } from "./essayText";

interface EssayBodyProps {
  readonly text: EssayText;
  readonly styles: EssayTextStyles;
}

/** The text of an essay. Only the parts listed here are ever shown, so nothing else can get into the page. */
export function EssayBody({ text, styles }: EssayBodyProps) {
  return <Nodes nodes={toDocument(text).content} styles={styles} />;
}

interface NodesProps {
  readonly nodes: readonly RichNode[] | undefined;
  readonly styles: EssayTextStyles;
}

function Nodes({ nodes = [], styles }: NodesProps) {
  // The text never changes while it is shown, so a part's position identifies it.
  return nodes.map((node, index) => <Node key={index} node={node} styles={styles} />);
}

function Node({ node, styles }: { readonly node: RichNode; readonly styles: EssayTextStyles }): ReactNode {
  const content = <Nodes nodes={node.content} styles={styles} />;
  switch (node.type) {
    case "text":
      return (node.marks ?? []).reduceRight<ReactNode>((inner, mark) => withMark(inner, mark, styles), node.text);
    case "hardBreak":
      return <br />;
    case "paragraph":
      return isEmptyNode(node) ? null : <p className={styles.paragraph}>{content}</p>;
    case "heading":
      // The essay's title is the page's h1, so the headings inside it start at h2.
      if (isEmptyNode(node)) return null;
      if (node.attrs?.level === 3) return <h3 className={styles.smallHeading}>{content}</h3>;
      if (node.attrs?.level === 4) return <h4 className={styles.smallestHeading}>{content}</h4>;
      return <h2 className={styles.heading}>{content}</h2>;
    case "blockquote":
      return <blockquote className={styles.quote}>{content}</blockquote>;
    case "bulletList":
      return <ul className={styles.bulletList}>{content}</ul>;
    case "orderedList": {
      const start = node.attrs?.start;
      return (
        <ol className={styles.orderedList} {...(typeof start === "number" ? { start } : {})}>
          {content}
        </ol>
      );
    }
    case "listItem":
      return <li>{content}</li>;
    case "codeBlock":
      return (
        <pre className={styles.codeBlock}>
          <code>{content}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr className={styles.rule} />;
    case "image": {
      const src = safeImage(node.attrs?.src);
      const alt = node.attrs?.alt;
      return src ? (
        <img src={src} alt={typeof alt === "string" ? alt : ""} loading="lazy" className={styles.image} />
      ) : null;
    }
    default:
      return null;
  }
}

function withMark(inner: ReactNode, mark: RichMark, styles: EssayTextStyles): ReactNode {
  switch (mark.type) {
    case "bold":
      return <strong>{inner}</strong>;
    case "italic":
      return <em>{inner}</em>;
    case "underline":
      return <u>{inner}</u>;
    case "strike":
      return <s>{inner}</s>;
    case "code":
      return <code className={styles.code}>{inner}</code>;
    case "link": {
      const href = safeLink(mark.attrs?.href);
      if (!href) return inner;
      const elsewhere = /^https?:/i.test(href);
      return (
        <a href={href} className={styles.link} {...(elsewhere ? { target: "_blank", rel: "noopener" } : {})}>
          {inner}
        </a>
      );
    }
    default:
      return inner;
  }
}
