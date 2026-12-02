import type { ReactNode } from 'react';
import { useTranslation } from '@/lib/i18n';
import { fill, formatNumber, formatZulu, localeOf, monthName, weekdayName } from '@/lib/format';
import { cn } from '@/lib/utils';
import { SlideBody } from '../primitives';
import { RhythmHeatmap } from './RhythmHeatmap';
import { RhythmMonths } from './RhythmMonths';
import type { SlideProps } from './types';

type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';

interface Tile {
  key: string;
  icon: ReactNode;
  value: string;
  label: string;
  /** Indigo glass: the tile the headline is about. */
  highlight?: boolean;
}

/** Time of day of an hour in UTC, which is how the network keeps time. */
function dayPart(hour: number): DayPart {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 22) return 'evening';
  return 'night';
}

export function RhythmSlide({ data, stats }: SlideProps) {
  const { t, language } = useTranslation();
  const text = t.slides.rhythm;
  const rhythm = stats.rhythm;
  const { favourite_weekday: weekday, peak_hour: hour, peak_month: peakMonth } = rhythm;

  const part = hour == null ? null : dayPart(hour);
  const day = weekday == null ? null : weekdayName(weekday, language);
  const headline = day && part ? text.headline[part] : day ? text.headline.dayOnly : part ? text.headline.hourOnly[part] : text.headline.fallback;
  const dayNames = { day: day ?? '', dayLower: (day ?? '').toLocaleLowerCase(localeOf(language)) };

  const streak = rhythm.longest_streak;
  const tiles: Tile[] = [];
  if (streak > 0) {
    tiles.push({ key: 'streak', icon: <FlameIcon className="stroke-tb-mint" />, value: fill(streak === 1 ? text.streak.one : text.streak.other, { n: formatNumber(streak, language) }), label: text.streakLabel });
  }
  if (weekday != null) {
    const short = weekdayName(weekday, language, 'short').replace('.', '');
    tiles.push({ key: 'day', icon: <CalendarIcon className="stroke-tb-sky" />, value: short.toLocaleUpperCase(localeOf(language)), label: text.favouriteDay });
  }
  if (hour != null) {
    const Icon = part === 'morning' || part === 'afternoon' ? SunIcon : MoonIcon;
    tiles.push({ key: 'hour', icon: <Icon className="stroke-white" />, value: formatZulu(hour), label: text.peakHour, highlight: true });
  }

  return (
    <SlideBody
      lead={
        <>
          <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] lg:text-[52px]">
            {fill(headline.lead, dayNames)} <span className="tb-text-gradient">{headline.accent}</span>
          </h1>
          <p className="text-[15px] leading-[1.45] text-tb-muted lg:text-xl">
            {fill(rhythm.active_days === 1 ? text.activeDays.one : text.activeDays.other, { days: formatNumber(rhythm.active_days, language) })}
            {peakMonth != null && ` ${fill(text.peakMonth, { month: monthName(peakMonth, language) })}`}
          </p>
        </>
      }
    >
      <div className="flex flex-col gap-3.5 lg:gap-5">
        <RhythmHeatmap days={rhythm.days} year={data.year} activeDays={rhythm.active_days} />
        <RhythmMonths months={rhythm.months} peakMonth={peakMonth} />

        {tiles.length > 0 && (
          <div className="grid gap-2 lg:gap-4" style={{ gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))` }}>
            {tiles.map((tile) => (
              <div key={tile.key} className={cn('flex flex-col gap-1 rounded-[20px] px-2.5 py-3 lg:rounded-3xl lg:p-5', tile.highlight ? 'tb-glass-indigo' : 'tb-glass')}>
                {tile.icon}
                <span className="font-mono text-[22px] font-extrabold leading-none lg:text-[28px]">{tile.value}</span>
                <span className={cn('text-xs font-medium lg:text-sm', tile.highlight ? 'text-tb-soft' : 'text-tb-muted')}>{tile.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </SlideBody>
  );
}

function TileIcon({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const FlameIcon = ({ className }: { className?: string }) => (
  <TileIcon className={className}>
    <path d="M12 12c2 -2.96 0 -7 -1 -8c0 3.038 -1.773 4.741 -3 6c-1.226 1.26 -2 3.24 -2 5a6 6 0 1 0 12 0c0 -1.532 -1.056 -3.94 -2 -5c-1.786 3 -2.791 3 -4 2z" />
  </TileIcon>
);

const CalendarIcon = ({ className }: { className?: string }) => (
  <TileIcon className={className}>
    <path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" />
    <path d="M16 3v4" />
    <path d="M8 3v4" />
    <path d="M4 11h16" />
  </TileIcon>
);

const MoonIcon = ({ className }: { className?: string }) => (
  <TileIcon className={className}>
    <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z" />
  </TileIcon>
);

const SunIcon = ({ className }: { className?: string }) => (
  <TileIcon className={className}>
    <path d="M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />
    <path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" />
  </TileIcon>
);
