import { useTranslation, type Language } from '@/lib/i18n';
import type { Translations } from '@/lib/i18n/translations/en';
import { fill, formatDays, formatNumber, percentChange, wholeHours } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ArrowUpIcon, SlideBody } from '../primitives';
import type { SlideProps } from './types';
import { CountUp } from './NumbersCountUp';
import { RichText } from '../RichText';
import { NumbersTiles } from './NumbersTiles';

type NumbersText = Translations['slides']['numbers'];

/** Slide 1, "the big picture": time online, the year in four tiles and the distance flown. */
export function NumbersSlide({ data, stats }: SlideProps) {
  const { t, language } = useTranslation();
  const text = t.slides.numbers;
  const { totals, previous } = stats;

  // Under an hour online, the big number is in minutes.
  const hours = wholeHours(totals.online_seconds);
  const big = hours > 0 ? hours : Math.floor(totals.online_seconds / 60);
  const unit = hours > 0 ? (hours === 1 ? text.hour : text.hours) : big === 1 ? text.minute : text.minutes;
  const change = previous ? percentChange(totals.online_seconds, previous.online_seconds) : null;

  return (
    <SlideBody
      className="[&>div]:min-w-0"
      lead={
        <div className="mt-1.5 flex flex-col gap-0.5 lg:mt-0 lg:gap-2.5">
          <h1 className="flex flex-col gap-0.5 lg:gap-2.5">
            <span className="text-[17px] font-medium text-tb-muted lg:text-[22px]">{fill(text.intro, { year: data.year })}</span>
            <span className="flex flex-wrap items-baseline gap-x-1 lg:gap-x-2">
              <CountUp
                value={big}
                language={language}
                className="-my-[0.1em] text-[clamp(5rem,28.7vw,7rem)] font-extrabold leading-[1.15] tracking-[-0.05em] lg:text-[clamp(6rem,13vw,12rem)] lg:tracking-[-0.055em]"
              />
              <span className="text-4xl font-extrabold lg:text-5xl">{unit}</span>
            </span>
          </h1>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 lg:gap-x-3">
            <p className="text-base font-medium lg:text-xl">
              {totals.online_seconds >= 86400 ? <RichText text={text.days} values={{ days: formatDays(totals.online_seconds, language) }} /> : text.daysShort}
            </p>
            {previous && change !== null && <YearOverYear change={change} year={previous.year} text={text} language={language} />}
          </div>
        </div>
      }
    >
      <NumbersTiles stats={stats} />
      {totals.distance_nm > 0 && <Distance nauticalMiles={totals.distance_nm} laps={totals.earth_laps} text={text} language={language} />}
    </SlideBody>
  );
}

/** "38% vs 2025": green with an up arrow, neutral with a down arrow when the year was quieter. */
function YearOverYear({ change, year, text, language }: { change: number; year: number; text: NumbersText; language: Language }) {
  const values = { percent: formatNumber(Math.abs(change), language), year };
  const chip = 'inline-flex items-center gap-1 rounded-full px-2.5 py-[3px] font-mono text-[13px] font-bold lg:px-3 lg:py-[5px] lg:text-sm lg:shadow-[inset_0_1px_0_rgba(255,255,255,.2)] lg:backdrop-blur-xl';

  if (change === 0) return <span className={cn(chip, 'bg-white/10 text-tb-muted')}>{fill(text.yoyLevel, values)}</span>;

  const up = change > 0;
  return (
    <span className={cn(chip, up ? 'bg-tb-green/[.18] text-tb-mint' : 'bg-white/10 text-tb-muted')}>
      <ArrowUpIcon size={14} className={up ? undefined : 'rotate-180'} />
      <span aria-hidden="true">{fill(text.yoy, values)}</span>
      <span className="sr-only">{fill(up ? text.yoyUp : text.yoyDown, values)}</span>
    </span>
  );
}

/** Distance flown, compared with the Earth's circumference. */
function Distance({ nauticalMiles, laps, text, language }: { nauticalMiles: number; laps: number; text: NumbersText; language: Language }) {
  const rounded = Math.round(laps * 10) / 10;
  const percent = Math.round(laps * 100);

  return (
    <div className="tb-glass-indigo flex items-center gap-3.5 rounded-[26px] p-4 lg:gap-[22px] lg:rounded-[30px] lg:px-[26px] lg:py-[22px]">
      <svg aria-hidden="true" viewBox="0 0 78 78" className="size-[78px] shrink-0 lg:size-24">
        <circle cx="39" cy="39" r="22" strokeWidth="2" className="fill-tb-navy stroke-tb-azure" />
        <path d="M17 39h44 M39 17a34 34 0 0 1 0 44 M39 17a34 34 0 0 0 0 44" fill="none" strokeWidth="1.5" className="stroke-tb-azure" />
        <circle cx="39" cy="39" r="34" fill="none" strokeWidth="5" strokeLinecap="round" strokeDasharray="0 9" className="stroke-tb-green" />
      </svg>
      <div className="flex min-w-0 flex-col gap-0.5 lg:gap-1">
        <span className="font-mono text-[clamp(1.6rem,8.7vw,2.125rem)] font-bold leading-none lg:text-[44px]">
          {fill(text.distance, { distance: formatNumber(Math.round(nauticalMiles), language) })}
        </span>
        <p className="text-[15px]/[1.35] font-medium text-tb-soft lg:text-[17px]/[1.4]">
          {rounded > 1 ? (
            <RichText text={text.lapsMany} values={{ laps: formatNumber(rounded, language, Number.isInteger(rounded) ? 0 : 1) }} />
          ) : rounded === 1 ? (
            <RichText text={text.lapsOnce} />
          ) : percent >= 1 ? (
            <RichText text={text.lapsPartial} values={{ percent }} />
          ) : (
            text.lapsStart
          )}
        </p>
      </div>
    </div>
  );
}
