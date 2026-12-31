/** The two languages of an essay in the studio: which are written, and whether each text is where it belongs. */
import type { BlogFields, EssayWords, RichNode } from "@/types/blog";
import type { Language } from "@/types/content";
import { isEmptyNode, plainText } from "@/utils/essayDocument";

export const LANGUAGES = ["te", "en"] as const satisfies readonly Language[];

export const LANGUAGE_NAMES: Readonly<Record<Language, string>> = { te: "Telugu", en: "English" };

export const otherLanguage = (language: Language): Language => (language === "te" ? "en" : "te");

const NO_TEXT: RichNode = { type: "doc", content: [] };

export function wordsOf(essay: BlogFields, language: Language): EssayWords {
  return language === "te"
    ? { title: essay.title, excerpt: essay.excerpt, content: essay.content }
    : { title: essay.title_en, excerpt: essay.excerpt_en, content: essay.content_en ?? NO_TEXT };
}

/** The same words as fields of the essay. */
export function fieldsOf(words: Partial<EssayWords>, language: Language): Partial<BlogFields> {
  const { title, excerpt, content } = words;
  return language === "te"
    ? {
        ...(title === undefined ? {} : { title }),
        ...(excerpt === undefined ? {} : { excerpt }),
        ...(content ? { content } : {}),
      }
    : {
        ...(title === undefined ? {} : { title_en: title }),
        ...(excerpt === undefined ? {} : { excerpt_en: excerpt }),
        ...(content ? { content_en: content } : {}),
      };
}

/** Whether the essay itself is written in a language; a title alone is not an essay. */
export const isWritten = (essay: BlogFields, language: Language): boolean =>
  !isEmptyNode(wordsOf(essay, language).content);

/** The language that most letters belong to: a Telugu text may name SEBI. Null without letters. */
export function languageOfText(text: string): Language | null {
  const telugu = text.match(/\p{Script=Telugu}/gu)?.length ?? 0;
  const latin = text.match(/[a-z]/gi)?.length ?? 0;
  if (telugu === latin) return null;
  return telugu > latin ? "te" : "en";
}

/** Whether the text on a language's side is in the other language. */
export const isInWrongLanguage = (essay: BlogFields, side: Language): boolean =>
  languageOfText(plainText(wordsOf(essay, side).content)) === otherLanguage(side);

/** The side that holds a text of the other language, while that language's own side is still free. */
export function misplacedSide(essay: BlogFields): Language | null {
  const side = (["en", "te"] as const).find((language) => isInWrongLanguage(essay, language));
  return side && !isWritten(essay, otherLanguage(side)) ? side : null;
}

/** Moves a misplaced text to its own side, with a title and summary that are in the same language. */
export function moveWords(essay: BlogFields, from: Language): Partial<BlogFields> {
  const to = otherLanguage(from);
  const [here, there] = [wordsOf(essay, from), wordsOf(essay, to)];
  const titleMoves = languageOfText(here.title) === to;
  const excerptMoves = languageOfText(here.excerpt) === to;
  return {
    ...fieldsOf(
      {
        title: titleMoves ? there.title.trim() || here.title : there.title,
        excerpt: excerptMoves ? there.excerpt.trim() || here.excerpt : there.excerpt,
        content: here.content,
      },
      to,
    ),
    ...fieldsOf(
      { title: titleMoves ? "" : here.title, excerpt: excerptMoves ? "" : here.excerpt, content: NO_TEXT },
      from,
    ),
  };
}
