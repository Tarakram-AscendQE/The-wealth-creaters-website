import { useEffect, useRef } from "react";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { useStageFit } from "@/hooks/useStageFit";
import type { LaunchFilm, LaunchState } from "@/services/launchFilm";
import { cn } from "@/utils/cn";
import { GoldSparks } from "./GoldSparks";
import { LaunchControls } from "./LaunchControls";
import { LaunchCountdown } from "./LaunchCountdown";
import { LaunchStage } from "./LaunchStage";

interface LaunchOverlayProps {
  readonly film: LaunchFilm;
  readonly state: LaunchState;
}

/** The countdown and launch film, covering the home page. The rules are in services/launchFilm.ts. */
export function LaunchOverlay({ film, state }: LaunchOverlayProps) {
  const overlay = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const mark = useRef<SVGSVGElement>(null);

  const open = state.mode !== null;
  const fit = useStageFit(overlay, controls, open);
  const sunUp = state.shield || (state.style === "sunrise" && state.playing);

  useEffect(() => {
    if (open) start.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div
      ref={overlay}
      role="dialog"
      aria-label="The Wealth Creaters launch"
      className={cn(
        "fixed inset-0 z-100 hidden overflow-hidden bg-[radial-gradient(ellipse_75%_60%_at_50%_58%,#0d1d52,#050f2e_72%)] text-ivory launch-open:block",
        state.exit === "fade"
          ? "opacity-0 transition-opacity duration-300"
          : "transition-transform duration-900 ease-[cubic-bezier(.7,0,.2,1)]",
        state.exit === "lift" && "-translate-y-[102%]",
      )}
    >
      {/* Before the app starts, the empty overlay covers the page in the background color. */}
      {open ? (
        <>
          <div
            className={cn(
              "pointer-events-none absolute top-[46%] left-1/2 aspect-square w-[min(130vw,980px)] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,223,115,.5)_0,rgba(242,185,59,.26)_28%,rgba(242,185,59,0)_66%)]",
              sunUp ? "-translate-y-1/2 opacity-100" : "translate-y-[35%] opacity-0",
              state.shield && state.style !== "sunrise"
                ? "[transition:translate_1.2s_ease-out,opacity_1.2s]"
                : "[transition:translate_4.6s_cubic-bezier(.2,.7,.2,1),opacity_1.4s]",
            )}
          />
          <GoldSparks active={state.named} origin={mark} />
          {state.mode === "countdown" ? (
            <LaunchCountdown left={state.timeLeft} bottom={fit?.reserve} />
          ) : (
            <LaunchStage state={state} fit={fit} mark={mark} />
          )}
          {state.playing ? null : (
            <LanguageSwitch compact className="absolute top-3 right-3.5 z-5 bg-[rgba(5,15,46,.6)]" />
          )}
          <LaunchControls film={film} state={state} ref={controls} startRef={start} />
        </>
      ) : null}
    </div>
  );
}
