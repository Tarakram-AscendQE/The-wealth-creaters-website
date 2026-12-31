import { EssayBody } from "@/components/essays/EssayBody";
import type { EssayTextStyles } from "@/components/essays/essayText";
import type { Essay } from "@/types/essay";

const BODY: EssayTextStyles = {
  paragraph: "mt-[.9em]",
  heading: "mt-[1.3em] font-telugu text-[1.25rem] text-ink",
  quote: "mt-[1em] border-l-4 border-bronze pl-4 font-bold",
};

/** Both languages of a new essay, one under the other. */
export function ComposerPreview({ essay: { title, body } }: { readonly essay: Essay }) {
  return (
    <div className="mt-4 rounded-[6px] bg-paper px-[clamp(18px,4vw,40px)] py-[26px] text-ink">
      <h3 lang="te" className="font-telugu text-[1.7rem]">
        {title.te}
      </h3>
      <EssayBody text={body.te} styles={BODY} />
      {body.en ? (
        <>
          <h3 className="mt-[26px] border-t border-[rgba(10,20,51,.25)] pt-[22px] font-latin text-[1.8rem] !leading-[1.2]">
            {title.en || title.te}
          </h3>
          <EssayBody text={body.en} styles={BODY} />
        </>
      ) : (
        <p className="mt-[.9em]">
          <i>No English translation yet. The page will say it is on its way.</i>
        </p>
      )}
    </div>
  );
}
