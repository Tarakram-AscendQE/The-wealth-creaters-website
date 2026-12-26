import { Bilingual, BilingualParagraph } from "@/components/common/Bilingual";
import { Container } from "@/components/common/Container";
import { START_HERE } from "@/content/start/startHere";
import { useTabs } from "@/hooks/useTabs";
import type { StartPath } from "@/types/content";

/** Pick a situation, and see what to learn first and which show to watch. */
export function SituationPicker() {
  const { selected, tabProps } = useTabs(START_HERE.paths.length);
  return (
    <Container className="pb-band">
      <div className="mt-3 grid grid-cols-[5fr_7fr] items-start gap-[clamp(20px,4vw,56px)] upto-860:grid-cols-1">
        <div
          role="tablist"
          aria-label="Situations"
          className="grid border-t border-rule upto-860:flex upto-860:flex-wrap upto-860:gap-2 upto-860:border-0"
        >
          {START_HERE.paths.map(({ situation }, index) => (
            <button
              key={situation.en}
              type="button"
              id={`situation-${index}`}
              aria-controls={`situation-panel-${index}`}
              {...tabProps(index)}
              className="cursor-pointer border-0 border-b border-rule bg-transparent px-3.5 py-[15px] text-left font-body text-[1.06rem] leading-[1.5] font-semibold text-haze hover:bg-[rgba(242,185,59,.1)] aria-selected:bg-gold aria-selected:text-ink upto-860:rounded-[4px] upto-860:border-[1.5px] upto-860:px-[13px] upto-860:py-2.5 upto-860:text-[0.98rem]"
            >
              <Bilingual text={situation} />
            </button>
          ))}
        </div>
        <div>
          {START_HERE.paths.map((path, index) => (
            <div
              key={path.situation.en}
              role="tabpanel"
              id={`situation-panel-${index}`}
              aria-labelledby={`situation-${index}`}
              hidden={index !== selected}
              className="rounded-[6px] border border-rule bg-indigo p-[clamp(22px,3.4vw,38px)]"
            >
              <Advice path={path} />
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}

/** What to learn first in one situation, and which show to watch. */
function Advice({ path }: { readonly path: StartPath }) {
  return (
    <>
      <h3 className="text-[1.35rem] text-sun">
        <Bilingual text={START_HERE.panelTitle} />
      </h3>
      <ol className="mt-3.5 mb-[22px] [counter-reset:lesson]">
        {path.lessons.map(({ name, explanation }) => (
          <li
            key={name.en}
            className="grid grid-cols-[40px_1fr] items-baseline border-b border-rule py-[13px] text-[1.08rem] [counter-increment:lesson] before:font-latin before:text-[1.5rem] before:leading-[1.2] before:font-semibold before:text-gold before:content-[counter(lesson)]"
          >
            <div>
              <b className="font-semibold">
                <Bilingual text={name} />
              </b>
              <BilingualParagraph text={explanation} className="mt-1 text-[0.98rem] text-mist" />
            </div>
          </li>
        ))}
      </ol>
      <p className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1 text-mist">
        <span>
          <Bilingual text={START_HERE.showLabel} />
        </span>
        <b className="font-display text-[1.2rem] text-ivory">
          <Bilingual text={path.show} />
        </b>
        <span>
          <Bilingual text={path.day} />
        </span>
      </p>
      <p className="mt-4 text-[0.88rem] text-mist">
        <Bilingual text={START_HERE.disclaimer} />
      </p>
    </>
  );
}
