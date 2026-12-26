import { Bilingual } from "@/components/common/Bilingual";
import { SITE_NAME_CAPS, SITE_NAME_TE } from "@/constants/site";
import { launchingOn, TIME_UNITS } from "@/content/launch";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { formatDate } from "@/utils/date";
import type { TimeLeft } from "@/utils/launch";

interface LaunchCountdownProps {
  readonly left: TimeLeft;
  /** Space kept free for the controls, in pixels. */
  readonly bottom: number | undefined;
}

/** What visitors see before the launch moment. The logo stays hidden until the film. */
export function LaunchCountdown({ left, bottom }: LaunchCountdownProps) {
  const { launch } = useSiteConfig();
  return (
    <div
      className="absolute inset-x-0 top-11 bottom-[118px] z-2 grid place-items-center p-5 text-center"
      style={{ bottom }}
    >
      <div>
        <span className="block font-body text-[14px] leading-[1.3] font-bold tracking-[.14em] text-gold">
          {SITE_NAME_CAPS}
        </span>
        <span className="mt-1 block font-telugu text-[1.25rem] leading-[1.6] font-bold" lang="te">
          {SITE_NAME_TE}
        </span>
        <h2 className="mt-[22px] text-[clamp(1.7rem,5vw,2.9rem)] text-ivory">
          <Bilingual text={launchingOn(formatDate(launch.at))} />
        </h2>
        <div className="mt-[22px] grid grid-cols-[repeat(4,minmax(64px,96px))] justify-center gap-2.5">
          {TIME_UNITS.map(({ unit, label }) => (
            <div key={unit} className="rounded-[5px] border border-rule bg-[rgba(12,26,71,.7)] px-1 pt-3 pb-2">
              <span className="block font-latin text-[clamp(1.9rem,6vw,2.9rem)] leading-none font-semibold tabular-nums">
                {String(left[unit]).padStart(2, "0")}
              </span>
              <small className="mt-1.5 block text-[0.8rem] text-mist">
                <Bilingual text={label} />
              </small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
