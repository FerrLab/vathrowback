import { useMemo } from 'react';
import { useTranslation } from '@/lib/i18n';
import { fill, formatNumber, localeOf, monthName } from '@/lib/format';
import { cn } from '@/lib/utils';
import { heatmapLayout } from './RhythmCalendar';

/** Cell size and gap of the artboard, used as viewBox units: the SVG scales with the card. */
const CELL = 5;
const STEP = CELL + 1.4;

/** The artboard's five levels, from "nothing" to "busiest day". */
const RAMP = [
  { fill: 'fill-white/8', background: 'bg-white/8' },
  { fill: 'fill-[#1D3F7A]', background: 'bg-[#1D3F7A]' },
  { fill: 'fill-tb-blue', background: 'bg-tb-blue' },
  { fill: 'fill-[#27A29A]', background: 'bg-[#27A29A]' },
  { fill: 'fill-tb-green', background: 'bg-tb-green' },
];

/** Months named above the grid on phones; wide screens have room for all twelve. */
const PHONE_MONTHS = [1, 4, 7, 10, 12];

interface RhythmHeatmapProps {
  /** Activity for each day of the year, 1 January first. */
  days: number[];
  year: number;
  activeDays: number;
  className?: string;
}

/** The year at a glance: one square per day, brighter on busier days. */
export function RhythmHeatmap({ days, year, activeDays, className }: RhythmHeatmapProps) {
  const { t, language } = useTranslation();
  const text = t.slides.rhythm;

  const { cells, months, columns } = useMemo(() => heatmapLayout(days, year), [days, year]);
  const titles = useMemo(() => {
    const dayMonth = new Intl.DateTimeFormat(localeOf(language), { day: 'numeric', month: 'short', timeZone: 'UTC' });
    return days.map((count, index) =>
      count > 0 ? fill(count === 1 ? text.dayTitle.one : text.dayTitle.other, { date: dayMonth.format(new Date(Date.UTC(year, 0, 1 + index))), n: formatNumber(count, language) }) : null,
    );
  }, [days, year, language, text]);

  if (cells.length === 0) return null;

  const width = columns * STEP - (STEP - CELL);
  const height = 7 * STEP - (STEP - CELL);

  return (
    <section className={cn('tb-glass flex flex-col gap-2 rounded-3xl p-3 lg:gap-3 lg:p-5', className)}>
      <div aria-hidden="true" className="relative h-2.5 font-mono text-[10px] font-semibold uppercase leading-none text-tb-subtle lg:h-3 lg:text-xs">
        {months.map(({ month, column }) => (
          <span key={month} className={cn('absolute top-0', !PHONE_MONTHS.includes(month) && 'hidden lg:inline')} style={{ left: `${((column * STEP) / width) * 100}%` }}>
            {monthName(month, language, 'short').replace('.', '').slice(0, 3)}
          </span>
        ))}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={fill(text.heatmap, { year, days: formatNumber(activeDays, language) })} className="block h-auto w-full">
        {cells.map((cell) => (
          <rect key={cell.index} x={cell.column * STEP} y={cell.row * STEP} width={CELL} height={CELL} rx={1.5} className={RAMP[cell.level].fill}>
            {titles[cell.index] && <title>{titles[cell.index]}</title>}
          </rect>
        ))}
      </svg>

      <div aria-hidden="true" className="flex items-center justify-end gap-1 text-[11px] font-medium leading-none text-tb-subtle lg:text-xs">
        {text.less}
        {RAMP.map((level) => (
          <span key={level.background} className={cn('size-[9px] rounded-[2px]', level.background)} />
        ))}
        {text.more}
      </div>
    </section>
  );
}
