import { Fragment, type ReactNode } from 'react';
import type { AtcPosition } from '@/types/throwback';
import { useTranslation } from '@/lib/i18n';
import { fill, formatDayMonth, formatDuration, formatLogbook, formatNumber, monthName, wholeHours } from '@/lib/format';
import { SlideBody } from '../primitives';
import type { SlideProps } from './types';
import { RichText } from '../RichText';
import { HEADLINE, LEDE } from './slideText';
import { TowerLadder } from './TowerLadder';

/** Slide 2, "on frequency": only for members who controlled this year. */
export function TowerSlide({ stats }: SlideProps) {
  const { t, language } = useTranslation();
  const text = t.slides.tower;
  const { atc, totals } = stats;

  if (!atc) return null;

  const hours = wholeHours(totals.atc_seconds);
  const sessions = totals.atc_sessions;
  const counts = { sessions: formatNumber(sessions, language), positions: formatNumber(atc.positions, language) };
  const summary = sessions <= 0 ? null : sessions === 1 ? text.oneSession : fill(atc.positions > 1 ? text.sessionsPositions : text.sessionsOnePosition, counts);

  const longest = atc.longest_session;
  const busiest = atc.busiest_month;
  const tiles: { label: string; value: string; note: ReactNode }[] = [];

  if (longest && longest.seconds > 0) {
    tiles.push({
      label: text.longest,
      value: formatDuration(longest.seconds),
      note: (
        <>
          <Callsign value={longest.callsign} />
          {longest.date && ` · ${formatDayMonth(longest.date, language)}`}
        </>
      ),
    });
  }
  if (busiest && busiest.seconds > 0) {
    tiles.push({ label: text.busiest, value: monthName(busiest.month, language), note: fill(text.onPosition, { time: formatDuration(busiest.seconds) }) });
  }

  return (
    <SlideBody
      className="[&>div]:min-w-0"
      lead={
        <>
          <h1 className={HEADLINE}>
            {hours >= 2 ? <RichText text={text.headlineHours} values={{ n: formatNumber(hours, language) }} /> : <RichText text={hours === 1 ? text.headlineHour : text.headlineShort} />}
          </h1>
          <p className={LEDE}>
            {summary} {text.flavour}
          </p>
        </>
      }
    >
      <HomePosition home={atc.home} share={totals.atc_seconds > 0 ? atc.home.seconds / totals.atc_seconds : null} />
      <TowerLadder ladder={atc.ladder} />
      {tiles.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 lg:gap-4 [&>*:last-child:nth-child(odd)]:col-span-2">
          {tiles.map((tile) => (
            <div key={tile.label} className="tb-glass flex min-w-0 flex-col gap-0.5 rounded-[20px] px-3.5 py-3 lg:rounded-3xl lg:p-5">
              <span className="text-[11px] font-semibold uppercase text-tb-subtle lg:text-xs">{tile.label}</span>
              <span className="font-mono text-[22px] font-bold leading-tight lg:text-[28px]">{tile.value}</span>
              <span className="text-xs font-medium text-tb-muted lg:text-sm">{tile.note}</span>
            </div>
          ))}
        </div>
      )}
    </SlideBody>
  );
}

/** "SBGR_TWR" that may wrap after an underscore instead of overflowing. */
function Callsign({ value }: { value: string }) {
  return (
    <>
      {value.split('_').map((part, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <>
              _<wbr />
            </>
          )}
          {part}
        </Fragment>
      ))}
    </>
  );
}

/** The most worked callsign, drawn as a paper flight strip. */
function HomePosition({ home, share }: { home: AtcPosition; share: number | null }) {
  const { t, language } = useTranslation();
  const text = t.slides.tower;
  const cell = 'flex min-w-0 flex-col justify-center px-3 py-2.5 lg:px-[18px] lg:py-3.5';
  const figure = 'font-mono text-xl font-bold leading-[1.1] lg:text-[26px]';
  const caption = 'text-[11px] font-semibold uppercase text-tb-ink-muted lg:text-xs';
  const percent = share === null ? 0 : Math.min(100, Math.round(share * 100));

  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="tb-eyebrow text-[11px] text-tb-mint">{text.home}</h2>
      <div className="grid grid-cols-[1.5fr_1fr_1fr] overflow-hidden rounded-[10px] bg-[#F4F1E6] text-tb-ink shadow-[0_10px_24px_rgba(0,0,0,.3)]">
        <div className={`${cell} border-r-[1.5px] border-[#C9C3AE] bg-[#DCEBF7]`}>
          <span className="font-mono text-[22px] font-bold leading-[1.1] wrap-anywhere lg:text-[28px]">
            <Callsign value={home.callsign} />
          </span>
          {percent > 0 && <span className="font-mono text-xs font-semibold text-tb-indigo">{fill(text.homeShare, { percent })}</span>}
        </div>
        <div className={`${cell} border-r-[1.5px] border-[#C9C3AE]`}>
          <span className={figure}>{formatLogbook(home.seconds)}</span>
          <span className={caption}>{text.hours}</span>
        </div>
        <div className={cell}>
          <span className={figure}>{formatNumber(home.sessions, language)}</span>
          <span className={caption}>{home.sessions === 1 ? text.session : text.sessions}</span>
        </div>
      </div>
    </section>
  );
}
