import { useEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@/services/launchSituation";

const COUNT = 120;
const FRAME_MS = 16.7;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  readonly size: number;
  readonly color: string;
}

function createSpark(x: number, y: number): Spark {
  const angle = Math.random() * Math.PI * 2;
  const speed = 2 + Math.random() * 7.5;
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 2.5,
    life: 1,
    size: 1.2 + Math.random() * 2.6,
    color: Math.random() < 0.3 ? "#fff3c4" : "#f2b93b",
  };
}

interface GoldSparksProps {
  readonly active: boolean;
  /** The mark the sparks burst from. */
  readonly origin: RefObject<SVGSVGElement | null>;
}

/** A short burst of gold when the mark is complete. */
export function GoldSparks({ active, origin }: GoldSparksProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!active || !canvas || !context || !origin.current || prefersReducedMotion()) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const box = origin.current.getBoundingClientRect();
    const sparks = Array.from({ length: COUNT }, () => createSpark(box.left + box.width / 2, box.top + box.height / 2));

    let last = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const step = Math.min(2.5, (now - last) / FRAME_MS);
      last = now;
      context.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const spark of sparks) {
        spark.x += spark.vx * step;
        spark.y += spark.vy * step;
        spark.vy += 0.12 * step;
        spark.vx *= 0.992;
        spark.life -= 0.011 * step;
        if (spark.life <= 0) continue;
        alive = true;
        context.globalAlpha = spark.life;
        context.fillStyle = spark.color;
        context.fillRect(spark.x, spark.y, spark.size, spark.size * 2.2);
      }
      context.globalAlpha = 1;
      if (alive) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active, origin]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-3 size-full" />;
}
