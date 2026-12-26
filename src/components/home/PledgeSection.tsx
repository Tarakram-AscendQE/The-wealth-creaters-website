import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { Container } from "@/components/common/Container";
import { SectionHeader } from "@/components/common/Section";
import { SebiText } from "@/components/common/SebiText";
import { SECTIONS } from "@/constants/routes";
import { PLEDGE } from "@/content/home/pledge";

const LINK = "font-semibold decoration-2 underline-offset-3";

/** "Our word": the eight promises, on paper. */
export function PledgeSection() {
  return (
    <section id={SECTIONS.pledge} className="bg-paper py-band text-ink [--tone-focus:var(--color-ink)]">
      <Container>
        <SectionHeader title={PLEDGE.title} intro={PLEDGE.intro} onPaper />
        <ol className="mt-[34px] grid grid-cols-2 gap-x-14 border-t-2 border-ink [counter-reset:promise] upto-860:grid-cols-1">
          {PLEDGE.promises.map(({ title, text }) => (
            <li
              key={title.en}
              className="grid grid-cols-[54px_1fr] border-b border-ink-rule py-[22px] [counter-increment:promise] before:font-latin before:text-[2.1rem] before:leading-[1.1] before:font-semibold before:text-bronze before:content-[counter(promise)]"
            >
              <div>
                <h3 className="text-[1.28rem] text-ink">
                  <Bilingual text={title} />
                </h3>
                <BilingualParagraph text={text} className="mt-1.5 text-slate" />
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
