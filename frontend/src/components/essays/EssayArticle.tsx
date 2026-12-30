import { readingTime, TRANSLATION_NOTE } from "@/content/essayPages";
import type { Language } from "@/types/content";
import type { Essay } from "@/types/essay";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/date";
import { hasText } from "@/utils/essayDocument";
import { EssayBody } from "./EssayBody";
import { essayTextStyles } from "./essayText";

const LINE_HEIGHT: Readonly<Record<Language, string>> = { te: "leading-[1.95]", en: "leading-[1.7]" };
const TITLE: Readonly<Record<Language, string>> = {
  te: "font-telugu leading-[1.38] font-bold tracking-normal",
  en: "font-display leading-[1.12] font-semibold tracking-[-0.01em]",
};

interface EssayArticleProps {
  readonly essay: Essay;
  readonly language: Language;
  readonly className?: string;
}

/** The essay in one language. Without a translation, the English view says so and shows the Telugu text. */
export function EssayArticle({ essay, language, className }: EssayArticleProps) {
  const { title, author, date, minutes, body } = essay;
  const translated = language === "te" || hasText(body.en);
  const styles = essayTextStyles(language);
  return (
    <article lang={language} className={className}>
      <h1 className={cn("text-[clamp(1.95rem,4.6vw,3rem)] text-ink", TITLE[language])}>
        {title[language] || title.te}
      </h1>
      <p
        className={cn(
          "mt-3.5 mb-[30px] border-b-2 border-ink pb-[18px] text-slate",
          language === "te" ? "text-[0.96rem]" : "font-latin text-[1.18rem]",
          LINE_HEIGHT[language],
        )}
      >
        {`${author[language] || author.te} · `}
        <time dateTime={date}>{formatDate(date)[language]}</time>
        {translated ? ` · ${readingTime(minutes)[language]}` : null}
      </p>
      {language === "en" ? (
        <p className={cn("mb-[1.6em] text-[0.92rem] text-slate", LINE_HEIGHT.en)}>
          {translated ? TRANSLATION_NOTE.translated : TRANSLATION_NOTE.pending}
        </p>
      ) : null}
      {translated ? (
        <EssayBody text={body[language]} styles={styles} />
      ) : (
        <div lang="te">
          <EssayBody text={body.te} styles={styles} />
        </div>
      )}
    </article>
  );
}
