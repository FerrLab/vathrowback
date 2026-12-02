import { useTranslation } from '@/lib/i18n';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

/** One row of a split-flap board: yellow characters on dark flaps with the hinge line across the middle. */
const FLAP =
  'rounded-[5px] bg-[linear-gradient(180deg,#1A1F3F_0_49%,#05081C_49%_51%,#1A1F3F_51%_100%)] py-[7px] pl-2 pr-1 font-mono text-[17px] font-bold leading-none tracking-[.18em] text-brz-yellow';

const ICON_PATHS = {
  // Aircraft climbing out and aircraft on final, each over a runway line.
  departures: 'M14.639 10.258l4.83 -1.294a2 2 0 1 1 1.035 3.863l-14.489 3.883l-4.45 -5.02l2.897 -.776l2.45 1.414l2.897 -.776l-3.743 -6.244l2.898 -.777l5.675 5.727z',
  arrivals: 'M15.157 11.81l4.83 1.295a2 2 0 1 1 -1.036 3.863l-14.489 -3.882l-1.345 -6.572l2.898 .776l1.414 2.45l2.898 .776l-.12 -7.279l2.898 .777l2.052 7.797z',
};

interface AirportsBoardProps {
  kind: keyof typeof ICON_PATHS;
  /** Busiest first. The board shows the top three. */
  rows: { icao: string; count: number }[];
  className?: string;
}

/** Departures or arrivals, in the style of an airport split-flap board. */
export function AirportsBoard({ kind, rows, className }: AirportsBoardProps) {
  const { t, language } = useTranslation();

  return (
    <section className={cn('flex min-w-0 flex-col gap-2 rounded-[20px] border border-white/[.12] bg-[#05081C]/[.88] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,.12),0_12px_32px_rgba(3,6,30,.35)] lg:p-4', className)}>
      <h2 className="tb-eyebrow flex items-center gap-1.5 text-[11px] text-brz-yellow">
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
          <path d={ICON_PATHS[kind]} />
          <path d="M3 21h18" />
        </svg>
        <span className="truncate">{t.slides.airports[kind]}</span>
      </h2>
      <ul className="flex flex-col gap-2">
        {rows.slice(0, 3).map((row) => (
          <li key={row.icao} className="flex items-center justify-between gap-2">
            <span className={FLAP}>{row.icao}</span>
            <span className="font-mono text-[15px] font-bold">{formatNumber(row.count, language)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
