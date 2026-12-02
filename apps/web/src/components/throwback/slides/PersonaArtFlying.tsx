import { Ink, Moon, Plane, Sky, Trail } from './PersonaArtParts';

/** Archetype illustrations about where and what the member flies. See PersonaArt for the list. */

/** A globe with an aircraft on a tilted orbit. */
export function GlobetrotterArt() {
  return (
    <>
      <Sky orbit={false} />
      {/* The orbit is drawn in two halves: one behind the globe, one in front. */}
      <Trail d="M69.4 97.6A70 20 -18 0 1 202.6 54.4" />
      <Ink className="fill-tb-navy stroke-tb-azure">
        <circle cx={136} cy={76} r={40} />
        <ellipse cx={136} cy={76} rx={17} ry={40} className="fill-none" />
        <path d="M96 76H176M102 56H170M102 96H170" strokeWidth={2} />
      </Ink>
      <Trail d="M202.6 54.4A70 20 -18 0 1 69.4 97.6" />
      <Plane x={202.5} y={54.5} rotate={-108} scale={1.5} solid />
    </>
  );
}

/** The design's own scene: a crescent moon and an aircraft climbing through the night. */
export function LongHaulNightOwlArt() {
  return (
    <>
      <Moon x={196} y={48} />
      <Sky />
      <Plane x={125} y={79} rotate={-18} scale={2.2} />
    </>
  );
}

/** A four-engined heavy seen head-on, navigation lights on the wingtips. */
export function HeavyHaulerArt() {
  return (
    <>
      <Sky />
      <Ink width={3.5}>
        <path d="M136 62V32M112 62H160" />
        <path d="M120 84L32 69M152 84L240 69" />
        <path d="M128 94V107M144 94V107" strokeWidth={2.5} />
      </Ink>
      <Ink className="fill-tb-navy stroke-white">
        <circle cx={92} cy={88} r={8.5} />
        <circle cx={60} cy={82.5} r={7.5} />
        <circle cx={180} cy={88} r={8.5} />
        <circle cx={212} cy={82.5} r={7.5} />
        <circle cx={136} cy={78} r={18} />
        <path d="M125 73Q136 66 147 73" className="fill-none" strokeWidth={2.5} />
      </Ink>
      <g className="fill-white">
        <circle cx={92} cy={88} r={2} />
        <circle cx={60} cy={82.5} r={2} />
        <circle cx={180} cy={88} r={2} />
        <circle cx={212} cy={82.5} r={2} />
        <circle cx={128} cy={109} r={3} />
        <circle cx={144} cy={109} r={3} />
      </g>
      <circle cx={32} cy={69} r={4} className="fill-tb-green" />
      <circle cx={240} cy={69} r={4} className="fill-tb-danger" />
    </>
  );
}

/** Two airports and the same two legs, there and back. */
export function AirBridgeRegularArt() {
  return (
    <>
      <Sky orbit={false} />
      <Trail d="M58 92Q136 6 214 92" />
      <Trail d="M214 92Q136 150 58 92" className="stroke-tb-azure" />
      <circle cx={58} cy={92} r={13} className="fill-tb-blue" opacity={0.3} />
      <circle cx={58} cy={92} r={7} className="fill-tb-blue" />
      <circle cx={214} cy={92} r={13} className="fill-tb-green" opacity={0.3} />
      <circle cx={214} cy={92} r={7} className="fill-tb-green" />
      <Plane x={136} y={49} scale={1.9} solid />
      <Plane x={136} y={121} rotate={180} scale={1.2} solid />
    </>
  );
}

/** A runway from above with the traffic pattern around it and an aircraft on downwind. */
export function PatternRatArt() {
  return (
    <>
      <Sky orbit={false} />
      <rect x={50} y={38} width={172} height={64} rx={24} className="fill-none stroke-tb-green" strokeWidth={4} strokeLinecap="round" strokeDasharray="0 9" />
      <Ink className="fill-tb-navy stroke-white">
        <rect x={78} y={93} width={116} height={18} rx={3} />
        <path d="M90 102H182" strokeWidth={2} strokeDasharray="7 8" strokeLinecap="butt" />
      </Ink>
      <Plane x={136} y={38} rotate={180} scale={1.6} solid />
    </>
  );
}

/** Short hops from one field to the next, barely leaving the ground. */
export function PuddleJumperArt() {
  return (
    <>
      <Sky orbit={false} />
      <Ink width={2} className="fill-none stroke-tb-azure">
        <ellipse cx={100} cy={122} rx={13} ry={3.5} />
        <ellipse cx={160} cy={122} rx={13} ry={3.5} />
        <ellipse cx={220} cy={122} rx={13} ry={3.5} />
      </Ink>
      <Trail d="M40 110Q70 58 100 110" />
      <Trail d="M100 110Q130 58 160 110" />
      <Trail d="M160 110Q190 58 220 110" />
      <g className="fill-white">
        <circle cx={40} cy={110} r={5} />
        <circle cx={100} cy={110} r={4} />
        <circle cx={160} cy={110} r={4} />
        <circle cx={220} cy={110} r={5} />
      </g>
      <Plane x={190} y={74} scale={1.6} solid />
    </>
  );
}

/** Three type cards fanned out, a different aircraft on each. */
export function TypeCollectorArt() {
  return (
    <>
      <Sky orbit={false} />
      <TypeCard x={86} y={82} rotate={-14} planeScale={1.1} />
      <TypeCard x={186} y={82} rotate={14} planeScale={1.3} />
      <TypeCard x={136} y={74} rotate={0} planeScale={1.7} accent />
    </>
  );
}

function TypeCard({ x, y, rotate, planeScale, accent }: { x: number; y: number; rotate: number; planeScale: number; accent?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x={-30} y={-42} width={60} height={84} rx={9} className={accent ? 'fill-tb-navy stroke-tb-green' : 'fill-tb-navy stroke-white'} strokeWidth={3} />
      <Plane x={0} y={-8} rotate={-45} scale={planeScale} />
      <path d="M-16 24H16M-10 32H10" className="fill-none stroke-tb-subtle" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
}
