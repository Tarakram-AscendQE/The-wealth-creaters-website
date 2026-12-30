/** The rich-text editor of the studio: what an essay's text can have, in the look of the published page. */
import { Heading } from "@tiptap/extension-heading";
import { Image } from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extension-placeholder";
import { mergeAttributes, useEditor, type Editor, type JSONContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { essayTextStyles } from "@/components/essays/essayText";
import type { RichNode } from "@/types/blog";
import type { Language } from "@/types/content";
import { isEmptyNode } from "@/utils/essayDocument";

const PLACEHOLDER: Readonly<Record<Language, string>> = {
  te: "వ్యాసాన్ని ఇక్కడ రాయండి…",
  en: "Write or paste the English translation here…",
};

function extensions(language: Language) {
  const styles = essayTextStyles(language);
  const look = (className: string) => ({ HTMLAttributes: { class: className } });
  const headings: Readonly<Record<number, string>> = {
    2: styles.heading,
    3: styles.smallHeading,
    4: styles.smallestHeading,
  };
  return [
    StarterKit.configure({
      heading: false,
      paragraph: look(styles.paragraph),
      blockquote: look(styles.quote),
      bulletList: look(styles.bulletList),
      orderedList: look(styles.orderedList),
      codeBlock: look(styles.codeBlock),
      horizontalRule: look(styles.rule),
      code: look(styles.code),
      link: { openOnClick: false, defaultProtocol: "https", ...look(styles.link) },
    }),
    // The title of the essay is the page's first heading, so the ones in the text start at the second level.
    Heading.extend({
      renderHTML({ node, HTMLAttributes }) {
        const level = Number(node.attrs.level);
        return [`h${level}`, mergeAttributes(HTMLAttributes, { class: headings[level] ?? "" }), 0];
      },
    }).configure({ levels: [2, 3, 4] }),
    Image.configure(look(styles.image)),
    Placeholder.configure({ placeholder: PLACEHOLDER[language] }),
  ];
}

export function useTextEditor(language: Language, content: RichNode | null, label: string): Editor {
  return useEditor({
    extensions: extensions(language),
    // The same form; TipTap only declares it as something that may be changed.
    content: content as JSONContent | null,
    editorProps: {
      attributes: {
        lang: language,
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        class: "min-h-[460px] px-[clamp(18px,4vw,44px)] py-8 outline-none",
      },
    },
  });
}

/** What was written, without the empty lines that an editor keeps at the end. */
export function documentOf(editor: Editor): RichNode {
  const { content = [] } = editor.getJSON() as RichNode;
  const end = content.findLastIndex((node) => !isEmptyNode(node));
  return { type: "doc", content: content.slice(0, end + 1) };
}
