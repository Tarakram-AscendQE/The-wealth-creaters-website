import { useEffect, useState, type RefObject } from "react";

/** Size of the film's stage, in its own pixels, with room to breathe. */
const STAGE = { width: 404, height: 600 } as const;
const MAX_SCALE = 1.9;
const MIN_SCALE = 0.2;
const GAP_ABOVE_CONTROLS = 34;
const GAP_AT_TOP = 50;

export interface StageFit {
  /** Space kept free for the controls at the bottom, in pixels. */
  readonly reserve: number;
  readonly scale: number;
}

/** Scales the stage to the screen, above however much room the controls need at the moment. */
export function useStageFit(
  overlay: RefObject<HTMLElement | null>,
  controls: RefObject<HTMLElement | null>,
  active: boolean,
): StageFit | null {
  const [fit, setFit] = useState<StageFit | null>(null);

  useEffect(() => {
    if (!active || !overlay.current || !controls.current) return;
    const bar = controls.current;
    // Also reports the size once at the start, before the next paint.
    const observer = new ResizeObserver(() => {
      const reserve = Math.ceil(bar.getBoundingClientRect().height) + GAP_ABOVE_CONTROLS;
      const scale = Math.min(
        window.innerWidth / STAGE.width,
        (window.innerHeight - reserve - GAP_AT_TOP) / STAGE.height,
        MAX_SCALE,
      );
      setFit({ reserve, scale: Math.max(MIN_SCALE, scale) });
    });
    observer.observe(overlay.current);
    observer.observe(bar);
    return () => {
      observer.disconnect();
    };
  }, [active, overlay, controls]);

  return active ? fit : null;
}
