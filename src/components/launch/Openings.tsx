import { GoldGradient } from "@/components/icons/GoldGradient";
import { cn } from "@/utils/cn";

const BELL_GOLD = "bell-gold";

/** The opening bell. It swings again for every ring. */
export function Bell({ rings, hidden }: { readonly rings: number; readonly hidden: boolean }) {
  return (
    <div
      // A new element for each ring restarts the swing.
      key={rings}
      className={cn(
        "absolute top-[26px] left-[18px] w-[86px] origin-[50%_8%] transition-opacity duration-350",
        rings > 0 && "animate-ring",
        hidden && "opacity-0",
      )}
    >
      <svg viewBox="0 0 64 72" aria-hidden="true">
        <defs>
          <GoldGradient id={BELL_GOLD} />
        </defs>
        <circle cx="32" cy="8" r="5" fill="none" className="stroke-gold" strokeWidth="3" />
        <path d="M32 12c-13 0-19 10-19 24v10l-7 10h52l-7-10V36c0-14-6-24-19-24Z" fill={`url(#${BELL_GOLD})`} />
        <path d="M6 56h52" stroke="#ffe9a8" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="32" cy="63" r="5" fill="#c88f24" />
      </svg>
    </div>
  );
}

/** One of the four lamps. */
export function Lamp({ id, lit }: { readonly id: string; readonly lit: boolean }) {
  return (
    <svg viewBox="0 0 44 46" className="mx-auto mb-0.5 block h-[44px] w-[42px]" aria-hidden="true">
      <defs>
        <GoldGradient id={id} />
      </defs>
      <g
        className={cn(
          "origin-bottom transition-[opacity,scale] duration-300 [transform-box:fill-box]",
          lit
            ? "scale-100 animate-flame opacity-100 [filter:drop-shadow(0_0_7px_rgba(255,214,90,.95))]"
            : "scale-[.3] opacity-0",
        )}
      >
        <path d="M22 3C27.5 11 29.5 17 22 26 14.5 17 16.5 11 22 3Z" fill="#ffd65a" />
        <path d="M22 12c2.6 4 3.2 7 0 12-3.2-5-2.6-8 0-12Z" fill="#fff7d6" />
      </g>
      <path d="M4 28h36c-1.2 9-8.6 14.5-18 14.5S5.200 37 4 28Z" fill={`url(#${id})`} />
      <path d="M3 28h38" stroke="#ffe9a8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
