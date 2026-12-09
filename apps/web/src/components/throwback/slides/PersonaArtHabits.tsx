import { Ink, Moon, Plane, Sky, Trail } from './PersonaArtParts';

/** Archetype illustrations about when and how the member is online. See PersonaArt for the list. */

/** A control tower on frequency. */
export function TowerVoiceArt() {
  return (
    <>
      <Sky />
      <Ink width={2.5} className="fill-none stroke-tb-green">
        <path d="M145.2 14.8A13 13 0 0 1 145.2 33.2M151.6 8.4A22 22 0 0 1 151.6 39.6" />
        <path d="M126.8 14.8A13 13 0 0 0 126.8 33.2M120.4 8.4A22 22 0 0 0 120.4 39.6" />
      </Ink>
      <Ink className="fill-tb-navy stroke-white">
        <path d="M136 46V24" />
        <path d="M121 152L127 84H145L151 152" />
        <path d="M118 76L110 52H162L154 76Z" />
        <path d="M127 52L130 76M145 52L142 76" strokeWidth={2} />
        <path d="M114 52L121 44H151L158 52" />
        <rect x={112} y={76} width={48} height={8} rx={2} />
      </Ink>
      <circle cx={136} cy={24} r={3.5} className="fill-tb-green" />
      <Plane x={224} y={36} rotate={165} scale={1.4} />
    </>
  );
}

/** A headset and an aircraft: both sides of the frequency. */
export function DoubleAgentArt() {
  return (
    <>
      <Sky />
      <Ink width={2.5} className="fill-none stroke-tb-green">
        <path d="M150.7 81A14 14 0 0 1 150.7 99M156.9 75.9A22 22 0 0 1 156.9 104.1" />
      </Ink>
      <Ink className="fill-tb-navy stroke-white">
        <path d="M70 82A32 32 0 0 1 134 82" className="fill-none" />
        <path d="M69 104Q70 122 92 122" className="fill-none" strokeWidth={2.5} />
        <rect x={62} y={76} width={15} height={30} rx={6.5} />
        <rect x={127} y={76} width={15} height={30} rx={6.5} />
      </Ink>
      <circle cx={95} cy={122} r={4.5} className="fill-tb-green" />
      <Plane x={204} y={56.5} rotate={-153} scale={2} solid />
    </>
  );
}

/** A big moon over the runway lights. */
export function NightOwlArt() {
  return (
    <>
      <Moon x={198} y={46} r={28} />
      <Sky orbit={false} />
      <g className="fill-white">
        <circle cx={128} cy={86} r={1.6} />
        <circle cx={121} cy={99} r={2.1} />
        <circle cx={113} cy={114} r={2.7} />
        <circle cx={104} cy={131} r={3.3} />
        <circle cx={144} cy={86} r={1.6} />
        <circle cx={151} cy={99} r={2.1} />
        <circle cx={159} cy={114} r={2.7} />
        <circle cx={168} cy={131} r={3.3} />
      </g>
      <g className="fill-tb-green">
        <circle cx={136} cy={90} r={1.4} />
        <circle cx={136} cy={103} r={1.9} />
        <circle cx={136} cy={118} r={2.4} />
        <circle cx={136} cy={135} r={3} />
      </g>
      <path d="M124 80H148" className="fill-none stroke-tb-green" strokeWidth={2.5} strokeLinecap="round" />
      <Plane x={72} y={50} rotate={24} scale={1.8} />
    </>
  );
}

/** The sun coming up while the first departure climbs out. */
export function DawnPatrolArt() {
  return (
    <>
      <Sky orbit={false} />
      <path d="M104 104A32 32 0 0 1 168 104Z" className="fill-tb-green/30 stroke-tb-green" strokeWidth={3} strokeLinejoin="round" />
      <Ink className="fill-none stroke-tb-mint" width={2.5}>
        <path d="M136 64V52M156.5 68.5L162.5 58.1M171.5 83.5L181.9 77.5M115.5 68.5L109.5 58.1M100.5 83.5L90.1 77.5" />
      </Ink>
      <Ink>
        <path d="M28 104H244" />
      </Ink>
      <Ink width={2.5} className="fill-none stroke-tb-azure">
        <path d="M110 115H162M120 125H152M129 135H143" />
      </Ink>
      <Plane x={212} y={48} rotate={-28} scale={1.8} />
    </>
  );
}

/** A week with only Saturday and Sunday ticked. */
export function WeekendWarriorArt() {
  const days = [0, 1, 2, 3, 4, 5, 6];
  return (
    <>
      <Sky orbit={false} />
      {days.map((day) =>
        day < 5 ? (
          <rect key={day} x={27 + day * 32} y={88} width={26} height={26} rx={7} className="fill-none stroke-tb-subtle" strokeWidth={2} />
        ) : (
          <g key={day}>
            <rect x={27 + day * 32} y={88} width={26} height={26} rx={7} className="fill-tb-green" />
            <path d={`M${34 + day * 32} 101l4.5 4.5l7.5 -9`} className="fill-none stroke-tb-navy" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ),
      )}
      <Plane x={198} y={48} rotate={-20} scale={2} />
    </>
  );
}

/** Four weeks of activity without a single gap. */
export function DailyDriverArt() {
  const weeks = [
    ['fill-tb-blue', 'fill-[#27A29A]', 'fill-tb-green', 'fill-tb-blue', 'fill-[#27A29A]', 'fill-tb-green', 'fill-[#27A29A]'],
    ['fill-[#27A29A]', 'fill-tb-green', 'fill-tb-blue', 'fill-tb-green', 'fill-tb-green', 'fill-[#27A29A]', 'fill-tb-green'],
    ['fill-tb-green', 'fill-tb-blue', 'fill-[#27A29A]', 'fill-tb-green', 'fill-[#27A29A]', 'fill-tb-green', 'fill-tb-blue'],
    ['fill-[#27A29A]', 'fill-tb-green', 'fill-tb-green', 'fill-[#27A29A]', 'fill-tb-blue', 'fill-tb-green', 'fill-tb-green'],
  ];
  return (
    <>
      <Sky orbit={false} />
      {weeks.map((week, row) => week.map((fill, column) => <rect key={`${row}-${column}`} x={30 + column * 20} y={38 + row * 20} width={15} height={15} rx={4} className={fill} />))}
      <Plane x={216} y={72} rotate={-18} scale={2.1} />
    </>
  );
}

/** Pilot wings above the four stripes of a captain. */
export function LineCaptainArt() {
  return (
    <>
      <Sky orbit={false} />
      <Ink className="fill-tb-navy stroke-white">
        <path d="M126 42Q96 28 62 36Q70 46 84 47Q88 55 100 55Q106 62 126 58Z" />
        <path d="M146 42Q176 28 210 36Q202 46 188 47Q184 55 172 55Q166 62 146 58Z" />
      </Ink>
      <Ink className="fill-tb-navy stroke-white">
        <circle cx={136} cy={48} r={12} />
        <rect x={92} y={84} width={88} height={46} rx={9} />
      </Ink>
      <circle cx={136} cy={48} r={4} className="fill-tb-green" />
      <path d="M110 93V121M127.3 93V121M144.7 93V121M162 93V121" className="fill-none stroke-tb-green" strokeWidth={7} strokeLinecap="round" />
    </>
  );
}

/** No flight plan: a trail that wanders wherever it likes, and no destination at the end of it. */
export function FreeSpiritArt() {
  return (
    <>
      <Sky />
      <Ink width={2.5} className="fill-none stroke-tb-mint">
        <path d="M30 118C62 70 96 132 124 96S150 40 178 62S186 104 204 92" strokeDasharray="2 9" />
      </Ink>
      <Ink width={2.5} className="fill-none stroke-white">
        <path d="M44 34H80M44 46H70M44 58H76" opacity={0.45} />
        <path d="M38 28L86 64M86 28L38 64" />
      </Ink>
      <Plane x={222} y={74} rotate={-28} scale={1.8} />
    </>
  );
}

/** A fair-weather flight: sun out, one cloud, no hurry. */
export function SundayFlyerArt() {
  return (
    <>
      <Sky orbit={false} />
      <circle cx={212} cy={42} r={15} className="fill-tb-green/30 stroke-tb-mint" strokeWidth={3} />
      <Ink width={2.5} className="fill-none stroke-tb-mint">
        <path d="M212 19V12M212 72V65M235 42H242M182 42H189M228.3 25.7L233.2 20.8M190.8 63.2L195.7 58.3M228.3 58.3L233.2 63.2M190.8 20.8L195.7 25.7" />
      </Ink>
      <Ink className="fill-tb-navy stroke-white">
        <path d="M54 112H118A13 13 0 0 0 114 87A20 20 0 0 0 78 84A19 19 0 0 0 54 112Z" />
      </Ink>
      <Plane x={140} y={56} rotate={-10} scale={1.9} />
    </>
  );
}
