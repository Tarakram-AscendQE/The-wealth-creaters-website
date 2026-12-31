import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { Container } from "@/components/common/Container";
import { PageTitle } from "@/components/common/PageHeading";
import { SebiText } from "@/components/common/SebiText";
import { PLEDGE } from "@/content/pledge/pledge";

const LINK = "font-semibold decoration-2 underline-offset-3";

/** "Our word": the eight promises, on paper, each with how to tell whether it is kept. */
export function PledgeSection() {
  return (
    <section className="bg-paper pt-[clamp(40px,6vw,76px)] pb-band text-ink [--tone-focus:var(--color-ink)]">
      <Container>
        <PageTitle title={PLEDGE.title} intro={PLEDGE.intro} onPaper />
        <BilingualParagraph text={PLEDGE.howToCheck} className="mt-1.5 max-w-[60ch] text-[1.06rem] text-slate" />
        <ol className="mt-[34px] grid grid-cols-2 gap-x-14 border-t-2 border-ink [counter-reset:promise] upto-860:grid-cols-1">
          {PLEDGE.promises.map(({ title, text, check }) => (
            <li
              key={title.en}
              className="grid grid-cols-[54px_1fr] border-b border-ink-rule py-[22px] [counter-increment:promise] before:font-latin before:text-[2.1rem] before:leading-[1.1] before:font-semibold before:text-bronze before:content-[counter(promise)]"
            >
              <div>
                <h2 className="text-[1.28rem] text-ink">
                  <Bilingual text={title} />
                </h2>
                <BilingualParagraph text={text} className="mt-1.5 text-slate" />
                <BilingualParagraph text={check} className="mt-2 text-[0.95rem] font-medium text-umber" />
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-[34px] max-w-[74ch] border-l-4 border-bronze bg-parchment px-[22px] py-[18px] text-ink">
          <span className="te-only" lang="te">
            <SebiText text={PLEDGE.warning.te} linkClassName={LINK} />
          </span>
          <span className="en-only" lang="en">
            <SebiText text={PLEDGE.warning.en} linkClassName={LINK} />
          </span>
        </div>
      </Container>
    </section>
  );
}
