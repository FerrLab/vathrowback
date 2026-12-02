import type { ReactNode } from 'react';

/**
 * Pieces shared by the archetype illustrations (PersonaArt). Every scene is drawn in a
 * 272 x 150 viewBox, in the line-art style of the design: white strokes, a few green and
 * blue accents, shapes filled with the navy of the night sky so they hide what is behind.
 */

/** White line-art: wrap the outlines of a scene in this group. */
export function Ink({ width = 3, className = 'fill-none stroke-white', children }: { width?: number; className?: string; children: ReactNode }) {
  return (
    <g className={className} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  );
}

/**
 * The aircraft of the design (the same outline as PlaneIcon), centred on x, y. At 0 degrees it flies to the right.
 * `solid` fills it with the sky colour, for an aircraft drawn over a trail.
 */
export function Plane({ x, y, rotate = 0, scale = 2, solid }: { x: number; y: number; rotate?: number; scale?: number; solid?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale}) translate(-12 -12)`} className={solid ? 'fill-tb-navy stroke-white' : 'fill-none stroke-white'} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 10h4a2 2 0 0 1 0 4h-4l-4 7h-3l2 -7h-4l-2 2h-3l2 -4l-2 -4h3l2 2h4l-2 -7h3z" />
    </g>
  );
}

const STARS = [
  [40, 30, 1.6],
  [90, 18, 1.2],
  [248, 96, 1.4],
  [150, 26, 1],
  [22, 86, 1.2],
];

/** A handful of stars and, unless `orbit` is off, the dotted orbit of the VATSIM logo rising behind the scene. */
export function Sky({ orbit = true }: { orbit?: boolean }) {
  return (
    <>
      {orbit && (
        <g className="fill-none">
          <circle cx={136} cy={190} r={150} className="stroke-tb-green" strokeWidth={5} strokeLinecap="round" strokeDasharray="0 13" opacity={0.8} />
          <circle cx={136} cy={190} r={118} className="stroke-tb-blue" strokeWidth={1.5} opacity={0.7} />
        </g>
      )}
      <g className="fill-white">
        {STARS.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </>
  );
}

/** A crescent: the "bite" is the indigo the sky has around it, so place the moon near the top right. */
export function Moon({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} className="fill-tb-soft" />
      <circle cx={x + r * 0.46} cy={y - r * 0.31} r={r * 0.92} className="fill-tb-indigo" />
    </>
  );
}

/** A dotted trail: flight paths, orbits and circuits. */
export function Trail({ d, className = 'stroke-tb-green' }: { d: string; className?: string }) {
  return <path d={d} className={`fill-none ${className}`} strokeWidth={4} strokeLinecap="round" strokeDasharray="0 9" />;
}
