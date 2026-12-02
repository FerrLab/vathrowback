import type { AtcStats, Facility } from '@/types/throwback';
import { useTranslation, type Language } from '@/lib/i18n';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

/** One colour per rung, from indigo on the ground to green in the upper airspace. */
const RUNG_COLOURS: Record<Facility, string> = {
  DEL: 'bg-[#3F51B5]',
  GND: 'bg-[#2E6FB8]',
  TWR: 'bg-tb-blue',
  APP: 'bg-[#279C9C]',
  CTR: 'bg-tb-green',
};

/** "28h", or "45m" for a rung with less than an hour. */
function rungTime(seconds: number, language: Language): string {
  if (seconds <= 0) return '0h';
  if (seconds < 3600) return `${Math.max(1, Math.floor(seconds / 60))}m`;
  return `${formatNumber(Math.round(seconds / 3600), language)}h`;
}

/** Time on each kind of position, from delivery up to centre. The busiest rung is highlighted. */
export function TowerLadder({ ladder }: { ladder: AtcStats['ladder'] }) {
  const { t, language } = useTranslation();
  const text = t.slides.tower;
  const longest = Math.max(0, ...ladder.map((rung) => rung.seconds));

  if (longest <= 0) return null;

  return (
    <section className="tb-glass flex flex-col gap-2.5 rounded-3xl p-3.5 lg:gap-3.5 lg:p-5">
      <h2 className="tb-eyebrow text-[11px] text-tb-subtle">{text.ladder}</h2>
      <ul className="flex flex-col gap-2 lg:gap-2.5">
        {ladder.map((rung) => {
          const isTop = rung.seconds === longest;
          // A rung with any time at all keeps a visible bar.
          const width = rung.seconds > 0 ? Math.max(4, (rung.seconds / longest) * 100) : 0;

          return (
            <li key={rung.facility} className="grid grid-cols-[44px_1fr_52px] items-center gap-x-2.5 font-mono text-[13px] lg:text-[15px]">
              <abbr title={text.facilities[rung.facility]} className={cn('font-bold no-underline', rung.seconds <= 0 && 'text-tb-subtle')}>
                {rung.facility}
              </abbr>
              <span aria-hidden="true" className="h-3 rounded-full bg-white/[.08] lg:h-3.5">
                <span className={cn('block h-full rounded-full', RUNG_COLOURS[rung.facility] ?? 'bg-tb-blue')} style={{ width: `${width}%` }} />
              </span>
              <span className={cn('text-right', isTop ? 'font-bold text-white' : rung.seconds > 0 ? 'font-semibold text-tb-muted' : 'font-semibold text-tb-subtle')}>
                {rungTime(rung.seconds, language)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
