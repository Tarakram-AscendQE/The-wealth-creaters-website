import type { RefObject } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { buttonStyles } from "@/components/common/buttonStyles";
import { LAUNCH_STYLES } from "@/config/siteConfig";
import { OPENING_STYLE_LABEL, OPENINGS, SKIP_LABEL } from "@/content/launch";
import type { LaunchFilm, LaunchState } from "@/services/launchFilm";
import { cn } from "@/utils/cn";

interface LaunchControlsProps {
  readonly film: LaunchFilm;
  readonly state: LaunchState;
  readonly ref: RefObject<HTMLDivElement | null>;
  readonly startRef: RefObject<HTMLButtonElement | null>;
}

export function LaunchControls({ film, state, ref, startRef }: LaunchControlsProps) {
  const counting = state.mode === "countdown";
  return (
    <div
      ref={ref}
      className={cn(
        "absolute inset-x-0 bottom-[max(20px,3.5vh)] z-4 flex flex-col items-center gap-2.5 px-4 short:flex-row short:flex-wrap short:justify-center short:gap-x-3 short:gap-y-1.5",
        // The hidden start button (below) is taller than the rest of the row; this evens it out.
        counting ? "short:bottom-[2.4px]" : "short:bottom-2",
      )}
    >
      {state.playing ? null : (
        // During the countdown the button is hidden but keeps its height, so that nothing jumps when the
        // countdown ends. Where the controls share one row, it takes no width.
        <div className={counting ? "invisible whitespace-nowrap short:-mr-3 short:w-0" : "contents"}>
          <button
            ref={startRef}
            type="button"
            data-launch-start=""
            onClick={() => {
              film.play(true);
            }}
            className={buttonStyles("solid", "launch")}
          >
            <Bilingual text={OPENINGS[state.style].start} />
          </button>
        </div>
      )}
      {state.playing ? null : (
        // On the launch event's screen, and for reviewers.
        <div
          className={cn(
            "flex-wrap items-center justify-center gap-2 text-[0.85rem] text-mist",
            state.mode === "stage" ? "flex" : "hidden preview:flex",
          )}
        >
          <span>
            <Bilingual text={OPENING_STYLE_LABEL} />
          </span>
          {LAUNCH_STYLES.map((style) => (
            <button
              key={style}
              type="button"
              aria-pressed={state.style === style}
              onClick={() => {
                film.chooseStyle(style);
              }}
              className="cursor-pointer rounded-[3px] border border-rule bg-transparent px-[11px] py-[7px] font-body text-[0.85rem] leading-none font-semibold text-ivory aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-ink"
            >
              <Bilingual text={OPENINGS[style].name} />
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          film.close("fade");
        }}
        className={cn(
          "cursor-pointer border-0 bg-transparent p-2 font-body text-[0.95rem] leading-[1.3] font-medium text-mist underline underline-offset-3 short:px-2 short:py-1",
          // Live visitors cannot skip the countdown.
          counting && "invisible preview:visible",
        )}
      >
        <Bilingual text={SKIP_LABEL} />
      </button>
    </div>
  );
}
