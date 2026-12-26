/** Geometry of the TWC mark, in its own 100 × 120 units. The header and the launch film draw the same mark. */
export const MARK = {
  viewBox: "0 0 100 120",
  shield: "M50 6C40 14 26 18 10 18v44c0 26 18 42 40 52 22-10 40-26 40-52V18C74 18 60 14 50 6Z",
  /** The four rising bars, one for each service. */
  bars: [
    { x: 24, y: 68, height: 18 },
    { x: 38, y: 57, height: 29 },
    { x: 52, y: 45, height: 41 },
    { x: 66, y: 32, height: 54 },
  ],
  barWidth: 10,
  arrow: "M21 62 38 45l9 6 22-24",
  arrowHead: "m77 19-4 14-10-9Z",
} as const;
