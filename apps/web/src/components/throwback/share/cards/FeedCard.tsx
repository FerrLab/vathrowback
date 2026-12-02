import { cn } from '@/lib/utils';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { formatById } from '../formats';
import { CardDecor } from './decor';
import { equalColumns } from './layout';
import { ATC_GLASS, CardFooter, CardFrame, CardHeader, Figure, GLASS, RouteCodes, TileLabel, type ShareCardProps } from './parts';
import { cardTiles, pick } from './tiles';

const FORMAT = formatById('feed');

/** Feed, 4:5: built at 540 x 675, exported at 1080 x 1350. */
export function FeedCard({ model, theme }: ShareCardProps) {
  const { t } = useTranslation();
  const copy = t.share.card;
  const { topType, route } = model;

  const all = cardTiles(model, copy.labels);
  const tiles = pick([all.flights, all.distance, all.airports, all.atc ?? all.countries, all.sessions, all.positions], 4);
  const extras = (topType ? 1 : 0) + (route ? 1 : 0);

  return (
    <CardFrame format={FORMAT} theme={theme} className="flex flex-col gap-[20px] p-[36px]">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[8px] [background:var(--sc-stripe)]" />
      <CardDecor format="feed" theme={theme} route={route} />
      <CardHeader theme={theme} year={model.year} logoHeight={38} divisionLogo="h-[42px]" className="text-[13px]" />

      <div className="relative flex flex-col gap-[2px]">
        <span className="text-[19px] font-medium text-(--sc-soft)">{fill(copy.feed.kicker, { year: model.year })}</span>
        <Figure text={model.hero} size={132} maxWidth={464} tracking={-0.055} className="leading-[0.9]" />
      </div>

      {(model.archetype || model.topPercent !== null) && (
        <div className="relative flex flex-wrap items-center gap-[10px]">
          {model.archetype && <span className="rounded-full bg-(--sc-pill) px-[14px] py-[8px] text-[16px] font-bold text-(--sc-pill-text)">{model.archetype}</span>}
          {model.topPercent !== null && (
            <span className="rounded-full bg-(--sc-badge) px-[14px] py-[8px] font-mono text-[14px] font-extrabold uppercase text-(--sc-badge-text)">{fill(copy.topPercent, { n: model.topPercent })}</span>
          )}
        </div>
      )}

      {tiles.length > 0 && (
        <div className="relative grid gap-[8px]" style={{ gridTemplateColumns: equalColumns(tiles.length) }}>
          {tiles.map((tile) => (
            <div key={tile.id} className={cn('flex min-w-0 flex-col rounded-[20px] p-[12px]', tile.atc ? ATC_GLASS : GLASS)}>
              <TileLabel tile={tile} className="gap-[4px] text-[11px] font-bold uppercase" />
              <span className={cn('truncate font-mono text-[26px] font-extrabold', tile.atc && 'text-(--sc-atc-value)')}>{tile.value}</span>
            </div>
          ))}
        </div>
      )}

      {extras > 0 && (
        <div className="relative grid gap-[8px]" style={{ gridTemplateColumns: equalColumns(extras) }}>
          {topType && (
            <div className={cn('flex min-w-0 flex-col rounded-[20px] px-[14px] py-[12px]', GLASS)}>
              <span className="truncate text-[11px] font-bold uppercase text-(--sc-label)">{copy.labels.mostFlown}</span>
              <span className="truncate font-mono text-[24px] font-extrabold">
                {topType.icao} · {topType.flights}
              </span>
            </div>
          )}
          {route && (
            <div className={cn('flex min-w-0 flex-col rounded-[20px] px-[14px] py-[12px]', GLASS)}>
              <span className="truncate text-[11px] font-bold uppercase text-(--sc-label)">{copy.labels.onRepeat}</span>
              <RouteCodes departure={route.departure} destination={route.destination} arrowSize={20} className="gap-[6px] text-[24px]" />
            </div>
          )}
        </div>
      )}

      <CardFooter model={model} theme={theme} className="mt-auto text-[14px]" />
    </CardFrame>
  );
}
