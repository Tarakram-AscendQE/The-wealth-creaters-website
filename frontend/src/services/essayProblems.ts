/** What the studio asks an author to put right before an essay is saved. */
import type { BlogFields } from "@/types/blog";
import type { Language } from "@/types/content";
import { pageNameOf, slugify } from "@/utils/essayMarkup";
import { isWritten, LANGUAGE_NAMES, LANGUAGES, languageOfText, wordsOf } from "./essayLanguages";

type TextProblems = Partial<Record<"title" | "text", string>>;
type Problems = Partial<Record<Language, TextProblems>> & Partial<Record<"slug" | "published_on", string>>;

function textProblems(essay: BlogFields, language: Language): TextProblems {
  const { title } = wordsOf(essay, language);
  // An English title may be a Telugu word, but not in Telugu letters. In a Telugu one, SEBI or IPO are fine.
  const wrongTitle = language === "en" && languageOfText(title) === "te";
  return {
    ...(title.trim() && !wrongTitle ? {} : { title: `Write the title in ${LANGUAGE_NAMES[language]}.` }),
    ...(isWritten(essay, language) ? {} : { text: `Write the essay in ${LANGUAGE_NAMES[language]}.` }),
  };
}

/** What has to be put right in the languages that are written, or in the open one when there is no text yet. */
export function problemsOf(essay: BlogFields, open: Language): Problems {
  const written = LANGUAGES.filter((language) => isWritten(essay, language));
  return {
    ...Object.fromEntries(
      (written.length > 0 ? written : [open]).map((language) => [language, textProblems(essay, language)]),
    ),
    ...(slugify(essay.slug) || pageNameOf(essay.title_en)
      ? {}
      : { slug: "Write a page name in English letters, such as gold-and-chits." }),
    ...(essay.published_on ? {} : { published_on: "Choose the date." }),
  };
}
