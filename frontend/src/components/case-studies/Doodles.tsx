/**
 * Line icons and hand-drawn-style doodles for the case study pages. Server components, no state.
 * Doodle paths use pathLength="1" so CSS can "draw" them in (stroke-dashoffset 1 → 0) when their section appears.
 */

export type CaseIcon = "overview" | "challenges" | "transformation" | "solutions" | "partnership" | "details";

/** Small 24px line icon for badges and the process strip. */
export function Icon({ name }: { name: CaseIcon }) {
  const paths: Record<CaseIcon, React.ReactNode> = {
    // binoculars
    overview: (
      <>
        <circle cx="7" cy="15.5" r="3.5" />
        <circle cx="17" cy="15.5" r="3.5" />
        <path d="M10.5 15.5h3M5 12.5 7 5h2.5l1 6M19 12.5 17 5h-2.5l-1 6" />
      </>
    ),
    // target
    challenges: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="12" cy="12" r="0.8" />
      </>
    ),
    // compass
    transformation: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="m15.5 8.5-2 5-5 2 2-5z" />
      </>
    ),
    // lightbulb
    solutions: <path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" />,
    // linked rings
    partnership: (
      <>
        <circle cx="9" cy="12" r="5" />
        <circle cx="15" cy="12" r="5" />
      </>
    ),
    // layers
    details: <path d="m12 3 9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5" />,
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="pj-icon">
      {paths[name]}
    </svg>
  );
}

/** Arc from angle a to b (degrees, 0 = up, clockwise) on a circle around (100, 100). */
const arc = (r: number, a: number, b: number) => {
  const p = (deg: number) => {
    const t = ((deg - 90) * Math.PI) / 180;
    return `${(100 + r * Math.cos(t)).toFixed(1)} ${(100 + r * Math.sin(t)).toFixed(1)}`;
  };
  return `M${p(a)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}`;
};

/** Large line drawing shown beside each section heading. */
export function Doodle({ name }: { name: CaseIcon }) {
  const shapes: Record<CaseIcon, string[]> = {
    // binoculars looking out, with sight lines
    overview: [
      "M58 132a26 26 0 1 0 0.1 0",
      "M142 132a26 26 0 1 0 0.1 0",
      "M84 130h32",
      "M40 112 54 52h22l8 44",
      "M160 112 146 52h-22l-8 44",
      "M100 30v-14M70 36l-8-12M130 36l8-12",
    ],
    // circular maze with a way in
    challenges: [
      arc(80, 20, 340),
      arc(60, 200, 520),
      arc(40, 60, 380),
      arc(20, 250, 560),
      "M100 20v20M100 160v20M40 100h20M140 100h20",
    ],
    // compass with a dotted ring and ticks
    transformation: [
      "M100 20a80 80 0 1 0 0.1 0",
      "M100 44a56 56 0 1 0 0.1 0",
      "M100 20v14M100 166v14M20 100h14M166 100h14",
      "M130 70 112 112 70 130 88 88Z",
      "M88 88 112 112",
    ],
    // lightbulb with rays
    solutions: [
      "M100 40a42 42 0 0 0-25 75.6c5 3.6 8 9.4 8 15.6v4h34v-4c0-6.2 3-12 8-15.6A42 42 0 0 0 100 40z",
      "M84 148h32M88 162h24",
      "M100 84v34M88 96l12-12 12 12",
      "M100 14v12M44 38l9 9M156 38l-9 9M24 92h12M164 92h12",
    ],
    // linked rings with a loop flowing through
    partnership: [
      "M78 100a34 34 0 1 0 0.1 0",
      "M122 100a34 34 0 1 0 0.1 0",
      "M20 150c30-40 60 20 90-10s50-40 70-10",
    ],
    // stacked layers
    details: [
      "M100 40 170 76 100 112 30 76Z",
      "M30 104l70 36 70-36",
      "M30 132l70 36 70-36",
    ],
  };
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="pj-doodle">
      {shapes[name].map((d, i) => (
        <path key={i} d={d} pathLength={1} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </svg>
  );
}

/** Four-point sparkle. */
export const Sparkle = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
    <path d="M20 2c1.6 10 4.8 13.2 16 18-11.2 4.8-14.4 8-16 18-1.6-10-4.8-13.2-16-18C15.2 15.2 18.4 12 20 2z" />
  </svg>
);

/** Loose squiggle line. */
export const Squiggle = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 160 40" aria-hidden="true" className={className}>
    <path d="M4 28c14-22 26-22 34 0s22 22 34 0 22-22 34 0 22 22 34 0 10-14 16-14" pathLength={1} />
  </svg>
);

/** Circle made of dots. */
export const DotRing = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
    <circle cx="50" cy="50" r="44" />
  </svg>
);
