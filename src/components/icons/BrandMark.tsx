import { MARK } from "@/constants/brandMark";
import { GoldGradient } from "./GoldGradient";

const GOLD = "twc-gold";

/** The TWC shield. */
export function BrandMark({ className }: { readonly className?: string }) {
  return (
    <svg viewBox={MARK.viewBox} className={className} aria-hidden="true">
      <defs>
        <GoldGradient id={GOLD} />
      </defs>
      <path d={MARK.shield} className="fill-night" stroke={`url(#${GOLD})`} strokeWidth="5.5" strokeLinejoin="round" />
      <g fill="#fff">
        {MARK.bars.map((bar) => (
          <rect key={bar.x} width={MARK.barWidth} {...bar} />
        ))}
      </g>
      <path
        d={MARK.arrow}
        fill="none"
        stroke={`url(#${GOLD})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d={MARK.arrowHead} className="fill-gold" />
    </svg>
  );
}
