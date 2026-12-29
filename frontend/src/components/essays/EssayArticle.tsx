import { readingTime, TRANSLATION_NOTE } from "@/content/essayPages";
import type { Language } from "@/types/content";
import type { Essay } from "@/types/essay";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/date";
import { EssayBody, type EssayBodyStyles } from "./EssayBody";

/** English paragraphs are set in the Latin serif, a little larger; Telugu needs more space between lines. */
const LINE_HEIGHT = "lang-te:leading-[1.95] lang-en:leading-[1.7]";
const TEXT_SIZE = "text-[1.15rem] lang-en:font-latin lang-en:text-[1.18rem]";

const BODY: EssayBodyStyles = {
  paragraph: cn("mb-[1.15em]", TEXT_SIZE, LINE_HEIGHT),
  heading: "mt-[1.7em] mb-[.55em] text-[1.5rem] text-ink",
  quote: "my-[1.6em] border-l-4 border-bronze py-1 pl-[22px]",
  quoteText:
    "font-display text-[1.35rem] font-bold lang-te:leading-[1.95] lang-en:font-latin lang-en:text-[1.5rem] lang-en:leading-[1.3] lang-en:font-semibold",
};

interface EssayArticleProps {
  readonly essay: Essay;
  readonly language: Language;
}

/** The essay in one language. Without a translation, the English view says so and shows the Telugu text. */
export function EssayArticle({ essay, language }: EssayArticleProps) {
  const { title, author, date, minutes, body } = essay;
  const translated = language === "te" || body.en.trim() !== "";
  return (
    <article lang={language} className={language === "te" ? "te-only" : "en-only"}>
      <h1 className="text-[clamp(1.95rem,4.6vw,3rem)] text-ink">{title[language] || title.te}</h1>
      <p
        className={cn(
          "mt-3.5 mb-[30px] border-b-2 border-ink pb-[18px] text-[0.96rem] text-slate lang-en:font-latin lang-en:text-[1.18rem]",
          LINE_HEIGHT,
        )}
      >
        {`${author[language] || author.te} · `}
        <time dateTime={date}>{formatDate(date)[language]}</time>
        {translated ? ` · ${readingTime(minutes)[language]}` : null}
      </p>
      {language === "en" ? (
        <p className={cn("mb-[1.6em] text-[0.92rem] text-slate", LINE_HEIGHT)}>
          {translated ? TRANSLATION_NOTE.translated : TRANSLATION_NOTE.pending}
        </p>
      ) : null}
      {translated ? (
        <EssayBody text={body[language]} styles={BODY} />
      ) : (
        <div lang="te">
          <EssayBody text={body.te} styles={BODY} />
        </div>
      )}
    </article>
  );
}
