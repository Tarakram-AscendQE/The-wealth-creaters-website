import { Bilingual } from "@/components/common/Bilingual";
import { Container } from "@/components/common/Container";
import { LAUNCH_STYLES } from "@/config/siteConfig";
import { OPENINGS } from "@/content/launch";
import { PREVIEW_RIBBON } from "@/content/site";
import type { LaunchStyle } from "@/types/config";

/** Reviewer's ribbon, shown while previewMode is true. On the home page it can replay the launch film. */
export function PreviewRibbon({ onReplay }: { readonly onReplay: ((style: LaunchStyle) => void) | null }) {
  return (
    <div className="preview-only border-b border-rule bg-indigo py-[7px] text-[0.84rem] leading-[1.5] text-mist">
      <Container className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span>
          <Bilingual text={PREVIEW_RIBBON.notice} />
        </span>
        {onReplay ? (
          <>
            <span>
              <Bilingual text={PREVIEW_RIBBON.launchFilm} />
            </span>
            {LAUNCH_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => {
                  onReplay(style);
                }}
                className="cursor-pointer rounded-[3px] border border-rule bg-transparent px-2.5 py-1.5 font-body text-[0.82rem] leading-none font-semibold text-sun hover:bg-glow"
              >
                <Bilingual text={OPENINGS[style].name} />
              </button>
            ))}
          </>
        ) : null}
      </Container>
    </div>
  );
}
