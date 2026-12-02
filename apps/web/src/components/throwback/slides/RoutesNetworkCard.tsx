import { useTranslation } from '@/lib/i18n';
import { fill, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { WorldMap } from '../WorldMap';
import { NETWORK_MAP, type NetworkMap } from './RoutesNetwork';

interface RoutesNetworkCardProps {
  map: NetworkMap;
  /** Number of different routes flown. */
  count: number;
  /** The routes listed under the map: the most flown ones after the #1 route. */
  others: { departure: string; destination: string; count: number }[];
  className?: string;
}

/** Every route on one map, with the route count and the runners-up as text. */
export function RoutesNetworkCard({ map, count, others, className }: RoutesNetworkCardProps) {
  const { t, language } = useTranslation();
  const text = t.slides.routes;
  const hasMap = map.arcs.length > 0;
  const routeCount = fill(count === 1 ? text.routeCount.one : text.routeCount.other, { count: formatNumber(count, language) });

  const title = (
    <h2 className={cn('rounded-full text-[10px] font-bold uppercase leading-[1.2] tracking-[.12em] text-tb-muted lg:text-[11px]', hasMap && 'absolute left-0 top-0 bg-tb-navy/75 px-2 py-[3px]')}>
      {text.network} · {routeCount}
    </h2>
  );

  return (
    <section className={cn('tb-glass flex flex-col gap-2 rounded-3xl px-4 py-3 lg:gap-3 lg:p-5', className)}>
      {hasMap ? (
        <div className="relative lg:mx-auto lg:w-full lg:max-w-[540px]">
          <WorldMap fit="points" points={map.points} arcs={map.arcs} width={NETWORK_MAP.width} height={NETWORK_MAP.height} padding={NETWORK_MAP.padding} label={text.networkMap} className="block h-auto w-full" />
          {title}
        </div>
      ) : (
        title
      )}

      {others.length > 0 && (
        <p className="flex flex-wrap gap-x-1.5 font-mono text-[11px] font-semibold leading-[1.3] text-tb-muted lg:text-[13px]">
          {others.map((route, index) => (
            <span key={`${route.departure}-${route.destination}`} className="whitespace-nowrap">
              {route.departure}→{route.destination} {fill(text.times, { n: formatNumber(route.count, language) })}
              {index < others.length - 1 && ' ·'}
            </span>
          ))}
        </p>
      )}
    </section>
  );
}
