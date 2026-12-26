import type { RefObject } from "react";
import { Bilingual } from "@/components/common/Bilingual";
import { GoldGradient } from "@/components/icons/GoldGradient";
import { MARK } from "@/constants/brandMark";
import { SITE_NAME_CAPS, SITE_NAME_TE, SITE_SHORT_NAME } from "@/constants/site";
import { HERO } from "@/content/home/hero";
import { OPENINGS, SERVICES } from "@/content/launch";
import type { StageFit } from "@/hooks/useStageFit";
import type { LaunchState } from "@/services/launchFilm";
import { cn } from "@/utils/cn";
import { Bell, Lamp } from "./Openings";

const GOLD = "launch-gold";

/** The services appear one after another under the name. */
const SERVICE_DELAYS = ["delay-700", "delay-950", "delay-1200", "delay-1450"] as const;

interface LaunchStageProps {
  readonly state: LaunchState;
  readonly fit: StageFit | null;
  readonly mark: RefObject<SVGSVGElement | null>;
}

/** The film itself, drawn on a stage of 340 × 600 pixels that is scaled to the screen. */
export function LaunchStage({ state, fit, mark }: LaunchStageProps) {
  return (
    <div className="absolute inset-x-0 top-11 bottom-[118px] z-2" style={{ bottom: fit?.reserve }}>
      <div
        className="absolute top-1/2 left-1/2 -mt-[300px] -ml-[170px] h-[600px] w-[340px] transition-transform duration-450"
        style={fit ? { transform: `scale(${fit.scale.toFixed(3)})` } : undefined}
      >
        <div
          className={cn(
            "absolute inset-0 transition-transform duration-1000 ease-[cubic-bezier(.6,0,.2,1)]",
            state.gathered && "-translate-y-[78px]",
          )}
        >
          {state.style === "bell" ? <Bell rings={state.rings} hidden={state.gathered} /> : null}
          <Invitation state={state} />
          <Mark state={state} ref={mark} />
          <ServiceNames state={state} />
          <Name shown={state.named} />
        </div>
      </div>
    </div>
  );
}

function Invitation({ state }: { readonly state: LaunchState }) {
  const { title, line } = OPENINGS[state.style];
  return (
    <div
      className={cn(
        "absolute inset-x-[-24px] top-[150px] text-center transition-opacity duration-400",
        state.playing && "opacity-0",
      )}
    >
      <b className="block font-display text-[27px] leading-[1.5] font-bold lang-en:text-[31px] lang-en:leading-[1.2] lang-en:font-semibold">
        <Bilingual text={title} />
      </b>
      <span className="mt-1.5 block text-[15px] text-mist">
        <Bilingual text={line} />
      </span>
    </div>
  );
}

/** The bars rise large, then gather to their place in the mark; the arrow and the shield are drawn around them. */
function Mark({ state, ref }: { readonly state: LaunchState; readonly ref: RefObject<SVGSVGElement | null> }) {
  const stroke = `url(#${GOLD})`;
  return (
    <svg
      ref={ref}
      viewBox={MARK.viewBox}
      className="absolute top-[150px] left-[75px] h-[228px] w-[190px] overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <GoldGradient id={GOLD} />
      </defs>
      <path
        d={MARK.shield}
        pathLength="1"
        fill="none"
        stroke={stroke}
        strokeWidth="5.5"
        strokeLinejoin="round"
        strokeDasharray="1"
        className={cn(
          "[transition:stroke-dashoffset_1s_ease-in-out,opacity_.1s]",
          state.shield ? "opacity-100 [stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:1]",
        )}
      />
      <g
        className={cn(
          "origin-[50px_86px] transition-transform duration-950 ease-[cubic-bezier(.6,0,.2,1)]",
          state.gathered ? "scale-100" : "scale-[2.9]",
        )}
      >
        {MARK.bars.map((bar, index) => (
          <rect
            key={bar.x}
            width={MARK.barWidth}
            {...bar}
            fill="#fff"
            className={cn(
              "origin-bottom transition-transform duration-620 ease-[cubic-bezier(.2,.8,.2,1)] [transform-box:fill-box]",
              index < state.raised ? "scale-y-100" : "scale-y-0",
            )}
          />
        ))}
      </g>
      <path
        d={MARK.arrow}
        pathLength="1"
        fill="none"
        stroke={stroke}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1"
        className={cn(
          "[transition:stroke-dashoffset_.6s_ease-in,opacity_.1s]",
          state.arrow ? "opacity-100 [stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:1]",
        )}
      />
      <path
        d={MARK.arrowHead}
        className={cn(
          "origin-center fill-gold [transform-box:fill-box] [transition:scale_.28s_cubic-bezier(.2,1.6,.4,1)_.52s,opacity_.1s_.52s]",
          state.arrow ? "scale-100 opacity-100" : "scale-[.2] opacity-0",
        )}
      />
    </svg>
  );
}

function ServiceNames({ state }: { readonly state: LaunchState }) {
  return (
    <div
      className={cn(
        "absolute top-[322px] left-4 grid w-[308px] grid-cols-[repeat(4,77px)] transition-opacity duration-350",
        state.gathered && "opacity-0",
      )}
    >
      {SERVICES.map((service, index) => {
        const lit = index < state.lit;
        return (
          <div key={service.en} className="text-center">
            {state.style === "lamp" ? <Lamp id={`lamp-gold-${index}`} lit={lit} /> : null}
            <b
              className={cn(
                "block px-0.5 font-body text-[13.5px] leading-[1.4] font-semibold transition-[opacity,translate] duration-400",
                lit ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0",
              )}
            >
              <Bilingual text={service} />
            </b>
          </div>
        );
      })}
    </div>
  );
}

function Name({ shown }: { readonly shown: boolean }) {
  return (
    <div
      className={cn(
        "absolute inset-x-[-30px] top-[392px] text-center transition-[opacity,translate] duration-700",
        shown ? "translate-y-0 opacity-100" : "translate-y-3.5 opacity-0",
      )}
    >
      <b className="block font-latin text-[48px] leading-none font-bold tracking-[.01em]">{SITE_SHORT_NAME}</b>
      <i className="mt-1.5 block font-body text-[13px] leading-[1.3] font-bold tracking-[.11em] text-gold not-italic">
        {SITE_NAME_CAPS}
      </i>
      <span className="mt-0.5 block font-telugu text-[20px] leading-[1.6] font-bold" lang="te">
        {SITE_NAME_TE}
      </span>
      <p className="mt-3.5 flex flex-wrap justify-center gap-x-2 gap-y-[7px]">
        {SERVICES.map((service, index) => (
          <span
            key={service.en}
            className={cn(
              "rounded-[3px] border border-[rgba(242,185,59,.55)] px-2.5 py-[3px] font-body text-[13px] leading-[1.45] font-semibold transition-[opacity,translate] duration-450",
              shown ? cn("translate-y-0 opacity-100", SERVICE_DELAYS[index]) : "translate-y-2 opacity-0",
            )}
          >
            <Bilingual text={service} />
          </span>
        ))}
      </p>
      <p
        className={cn(
          "mt-3 font-body text-[14px] leading-[1.5] font-semibold text-gold transition-opacity delay-1900 duration-600",
          shown ? "opacity-100" : "opacity-0",
        )}
      >
        <Bilingual text={HERO.motto} />
      </p>
    </div>
  );
}
