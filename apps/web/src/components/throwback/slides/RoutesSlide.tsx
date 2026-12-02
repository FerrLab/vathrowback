import { useMemo } from 'react';
import type { RouteLeg, RouteStats } from '@/types/throwback';
import { useTranslation, type Language } from '@/lib/i18n';
import { fill, formatDuration, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { SlideBody } from '../primitives';
import { buildNetworkMap } from './RoutesNetwork';
import { RoutesNetworkCard } from './RoutesNetworkCard';
import { RoutesTopCard } from './RoutesTopCard';
import type { SlideProps } from './types';

type TopRoute = NonNullable<RouteStats['top']>;

/** A favourite flown on at least this share of all flights "ran the show" (same bar as the air bridge archetype). */
const COMMUTER_SHARE = 0.3;
/** Below this distance the shortest hop earns a raised eyebrow. */
const TINY_HOP_NM = 30;

function headlineKey(count: number, top: TopRoute) {
  if (count <= 1) return top.count > 1 ? 'single' : 'once';
  if (top.count <= 1) return 'unique';
  return top.share >= COMMUTER_SHARE ? 'commuter' : 'many';
}

const sameFlight = (a: RouteLeg, b: RouteLeg) => a.departure === b.departure && a.destination === b.destination && a.distance_nm === b.distance_nm && a.seconds === b.seconds;

export function RoutesSlide({ stats }: SlideProps) {
  const { t, language } = useTranslation();
  const text = t.slides.routes;
  const { routes, airports } = stats;
  const { top, longest, shortest } = routes;
  const network = useMemo(() => buildNetworkMap(routes.network, airports.points), [routes.network, airports.points]);

  if (!top) return null;

  const headline = text.headline[headlineKey(routes.count, top)];
  const values = { count: formatNumber(routes.count, language), n: formatNumber(top.count, language) };

  // Two tiles need two different legs. A member with one measured flight has the same leg as longest and shortest.
  const isPair = Boolean(longest && shortest && !sameFlight(longest, shortest));
  const onlyLeg = isPair ? null : (longest ?? shortest);
  const onlyLegLabel = longest && shortest ? text.both : longest ? text.longest : text.shortest;
  const others = routes.network.filter((route) => route.departure !== top.departure || route.destination !== top.destination).slice(0, 3);
  const showNetwork = routes.count > 1 && (network.arcs.length > 0 || others.length > 0);
  // With a single route there is nothing to set the favourite against: its card already says it all.
  const showLegs = routes.count > 1 && Boolean(longest || shortest);

  const lead = (
    <>
      <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] lg:text-[52px]">
        {fill(headline.lead, values)} <span className="tb-text-gradient">{fill(headline.accent, values)}</span>
      </h1>
      <RoutesTopCard top={top} airports={airports.points} className="mt-2 lg:mt-3" />
    </>
  );

  // One route and nothing to compare: the favourite stands alone.
  if (!showLegs && !showNetwork) {
    return <div className="mx-auto flex w-full max-w-[560px] animate-tb-rise flex-col gap-1.5 lg:gap-3">{lead}</div>;
  }

  return (
    <SlideBody lead={lead}>
      {showLegs && (
        <div className="grid grid-cols-2 gap-2.5 lg:gap-4">
          {onlyLeg ? (
            <LegTile label={onlyLegLabel} leg={onlyLeg} language={language} highlight className="col-span-2" />
          ) : (
            <>
              <LegTile label={text.longest} leg={longest} language={language} highlight />
              <LegTile label={text.shortest} leg={shortest} language={language} note={shortest.distance_nm < TINY_HOP_NM ? text.shortNote : undefined} />
            </>
          )}
        </div>
      )}
      {showNetwork && <RoutesNetworkCard map={network} count={routes.count} others={others} className={cn(showLegs && 'mt-1 lg:mt-0')} />}
    </SlideBody>
  );
}

interface LegTileProps {
  label: string;
  leg: RouteLeg;
  language: Language;
  /** Indigo glass, for the leg that leads the pair. */
  highlight?: boolean;
  /** A short remark after the distance and aircraft. */
  note?: string;
  className?: string;
}

function LegTile({ label, leg, language, highlight, note, className }: LegTileProps) {
  const { t } = useTranslation();
  const details = [`${formatNumber(leg.distance_nm, language)} ${t.common.nm}`, leg.aircraft].filter(Boolean).join(' · ');

  return (
    <div className={cn('flex min-w-0 flex-col gap-[3px] rounded-[20px] px-3.5 py-3 lg:rounded-3xl lg:p-5', highlight ? 'tb-glass-indigo' : 'tb-glass', className)}>
      <span className={cn('text-[11px] font-bold uppercase leading-[1.2] tracking-[.12em] lg:text-xs', highlight ? 'text-tb-soft/85' : 'text-tb-subtle')}>{label}</span>
      <span className="truncate font-mono text-[17px] font-bold leading-[1.2] lg:text-xl">
        {leg.departure}→{leg.destination}
      </span>
      {leg.seconds > 0 && <span className="font-mono text-2xl font-extrabold leading-[1.1] lg:text-[32px]">{formatDuration(leg.seconds)}</span>}
      <span className={cn('text-xs font-medium lg:text-sm', highlight ? 'text-tb-soft' : 'text-tb-muted')}>{note ? `${details}. ${note}` : details}</span>
    </div>
  );
}
