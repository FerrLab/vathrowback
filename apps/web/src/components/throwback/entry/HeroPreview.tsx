import { cn } from '@/lib/utils';
import { demoThrowback } from '@/lib/demo';
import { THROWBACK_YEAR } from '@/lib/edition';
import { fill, formatNumber, wholeHours } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { BrandLockup } from '../primitives';

const CARD_SHADOW = 'shadow-[0_30px_60px_rgba(0,0,0,.5)]';

/**
 * The three share cards fanned out next to the desktop headline.
 * Decoration only: the values are the sample pilot's (lib/demo.ts), so the whole block is hidden from screen readers.
 */
export function HeroPreview({ className }: { className?: string }) {
  const { t, language } = useTranslation();
  const copy = t.entry.landing.preview;
  const stats = demoThrowback.stats;

  if (!stats) return null;

  const hours = `${formatNumber(wholeHours(stats.totals.online_seconds), language)}${t.common.hoursShort}`;
  const flights = formatNumber(stats.totals.flights, language);
  const route = stats.routes.top;

  return (
    <div aria-hidden="true" className={cn('relative h-[520px] min-w-0 flex-[1_1_400px]', className)}>
      {/* Story card */}
      <div className={cn('absolute left-[6%] top-[30px] flex h-[444px] w-[250px] -rotate-6 flex-col gap-2.5 rounded-[18px] border border-white/16 bg-linear-170 from-tb-indigo to-tb-navy to-70% p-[22px]', CARD_SHADOW)}>
        <BrandLockup size="sm" />
        <span className="mt-3.5 text-xs font-medium text-tb-soft">{copy.headline}</span>
        <span className="tb-text-gradient text-[76px] font-extrabold leading-[0.9] tracking-[-0.05em]">{hours}</span>
        <span className="rounded-[10px] bg-white/8 px-2.5 py-2 text-[13px] font-bold">{t.archetypes[stats.archetype.key].name}</span>
        <div className="grid grid-cols-2 gap-1.5">
          <PreviewTile value={flights} label={copy.flights} />
          <PreviewTile value={formatNumber(stats.totals.airports, language)} label={copy.airports} />
        </div>
      </div>

      {/* Boarding pass */}
      {route && (
        <div className={cn('absolute right-[4%] top-[120px] grid h-[225px] w-[300px] rotate-[5deg] grid-cols-[1fr_92px] overflow-hidden rounded-2xl bg-white text-tb-ink', CARD_SHADOW)}>
          <div className="flex min-w-0 flex-col gap-2 p-4">
            <span className="text-[9px] font-extrabold uppercase tracking-[.14em] text-tb-indigo">{copy.pass}</span>
            <span className="font-mono text-[26px] font-extrabold leading-none">{route.departure}</span>
            <span className="font-mono text-[26px] font-extrabold leading-none">{route.destination}</span>
            <span className="mt-auto text-[11px] font-semibold text-tb-ink-muted">{fill(copy.topRoute, { count: formatNumber(route.count, language) })}</span>
          </div>
          <div className="flex flex-col gap-1 border-l-2 border-dashed border-white/55 bg-[linear-gradient(170deg,#1C6BA3,#1A7F55)] px-2.5 py-3.5 text-white">
            <span className="text-[8px] font-bold uppercase tracking-[.12em]">{copy.online}</span>
            <span className="text-[28px] font-extrabold leading-none">{hours}</span>
            <span className="mt-auto h-[30px] bg-[repeating-linear-gradient(90deg,#fff_0_2px,transparent_2px_4px,#fff_4px_6px,transparent_6px_9px)]" />
          </div>
        </div>
      )}

      {/* Square card */}
      <div className={cn('absolute bottom-2.5 right-[18%] flex size-[190px] -rotate-3 flex-col items-center justify-center gap-1 rounded-[14px] border border-white/16 bg-radial-[circle_at_50%_40%] from-tb-indigo to-tb-navy to-80%', CARD_SHADOW)}>
        <span className="tb-text-gradient text-[44px] font-extrabold leading-none">{flights}</span>
        <span className="text-[11px] font-semibold text-tb-soft">{fill(copy.flightsIn, { year: THROWBACK_YEAR })}</span>
      </div>
    </div>
  );
}

function PreviewTile({ value, label }: { value: string; label: string }) {
  return (
    <span className="flex flex-col rounded-lg bg-tb-navy/60 p-2 font-mono text-base font-extrabold">
      {value}
      <span className="font-sans text-[9px] font-semibold uppercase text-tb-subtle">{label}</span>
    </span>
  );
}
