import { readingTime, TRANSLATION_NOTE } from "@/content/essayPages";
import type { Language } from "@/types/content";
import type { Essay } from "@/types/essay";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/date";
import { hasText } from "@/utils/essayDocument";
import { EssayBody } from "./EssayBody";
import { ESSAY_TITLE, essayTextStyles } from "./essayText";

const LINE_HEIGHT: Readonly<Record<Language, string>> = { te: "leading-[1.95]", en: "leading-[1.7]" };

interface EssayArticleProps {
  readonly essay: Essay;
  readonly language: Language;
  readonly className?: string;
}

/** The essay in one language. Without a translation, the English view says so and shows the Telugu text. */
export function EssayArticle({ essay, language, className }: EssayArticleProps) {
  const { title, author, date, minutes, body } = essay;
  const translated = language === "te" || hasText(body.en);
  const original = essay.writtenIn ?? "te";
  const note = !translated
    ? TRANSLATION_NOTE.pending
    : language === original || !hasText(body.en)
      ? null
      : language === "en"
        ? TRANSLATION_NOTE.fromTelugu
        : TRANSLATION_NOTE.fromEnglish;
  const styles = essayTextStyles(language);
  return (
    <article lang={language} className={className}>
      <h1 className={cn("text-[clamp(1.95rem,4.6vw,3rem)] text-ink", ESSAY_TITLE[language])}>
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
      {note ? <p className={cn("mb-[1.6em] text-[0.92rem] text-slate", LINE_HEIGHT[language])}>{note}</p> : null}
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
