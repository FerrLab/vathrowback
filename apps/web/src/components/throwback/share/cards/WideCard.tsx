import { cn } from '@/lib/utils';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { formatById } from '../formats';
import { CardDecor } from './decor';
import { barHeights, completeRows, SPAN_CLASS } from './layout';
import { ATC_GLASS, CardFooter, CardFrame, CardLogo, Figure, GLASS, TileLabel, type ShareCardProps } from './parts';
import { cardTiles, pick, relabel } from './tiles';

const FORMAT = formatById('wide');

/** Wide, 16:9: built at 800 x 450, exported at 1600 x 900. */
export function WideCard({ model, theme }: ShareCardProps) {
  const { t } = useTranslation();
  const copy = t.share.card;
  const { months } = model;

  const all = cardTiles(model, copy.labels);
  const tiles = completeRows(
    pick([all.flights, relabel(all.distance, copy.labels.nmFlown, { value: model.text.distanceFull }), all.airports, all.atc ?? all.countries, all.sessions, all.positions], 4),
    2,
  );

  const role = model.flights > 0 ? (model.atc ? copy.wide.both : copy.wide.pilot) : model.atc ? copy.wide.controller : copy.wide.pilot;
  const badge = [model.archetype, model.topPercent !== null && fill(copy.topPercent, { n: model.topPercent })].filter(Boolean).join(' · ');

  return (
    <CardFrame format={FORMAT} theme={theme} className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-[28px] px-[36px] py-[32px]">
      <CardDecor format="wide" theme={theme} />

      <div className="relative flex min-w-0 flex-col gap-[10px]">
        <CardLogo theme={theme} height={36} divisionClassName="h-[40px] self-start" />
        <span className="mt-[18px] text-[13px] font-extrabold uppercase tracking-[.18em] text-(--sc-eyebrow)">{fill(copy.wide.eyebrow, { year: model.year })}</span>
        <Figure text={model.hero} size={132} maxWidth={370} tracking={-0.055} className="leading-[0.88]" />
        <span className="text-[18px] font-semibold text-(--sc-soft)">{role}</span>
        {badge && <span className="mt-auto max-w-full self-start truncate rounded-full bg-(--sc-pill) px-[14px] py-[8px] text-[15px] font-bold text-(--sc-pill-text)">{badge}</span>}
      </div>

      <div className="relative flex min-w-0 flex-col gap-[12px]">
        {tiles.length > 0 && (
          <div className="grid grid-cols-2 gap-[10px]">
            {tiles.map((tile) => (
              <div key={tile.id} className={cn('flex min-w-0 flex-col rounded-[20px] px-[14px] py-[12px]', tile.atc ? ATC_GLASS : GLASS, SPAN_CLASS[tile.span ?? 1])}>
                <TileLabel tile={tile} className="gap-[5px] text-[11px] font-bold uppercase" />
                <span className={cn('flex min-w-0 items-baseline gap-[8px] font-mono text-[28px] font-extrabold', tile.atc && 'text-(--sc-atc-value)')}>
                  <span className={tile.detail ? 'shrink-0' : 'truncate'}>{tile.value}</span>
                  {tile.detail && <span className="-mr-[6px] truncate text-[11px] font-bold text-(--sc-atc-sub)">{tile.detail}</span>}
                </span>
              </div>
            ))}
          </div>
        )}

        {months && (
          <div className={cn('flex min-h-0 flex-1 flex-col gap-[6px] rounded-[20px] px-[14px] py-[12px]', GLASS)}>
            <span className="text-[11px] font-bold uppercase text-(--sc-label)">{months.kind === 'flights' ? copy.wide.flightsPerMonth : copy.wide.activityPerMonth}</span>
            <div className="grid min-h-0 flex-1 grid-cols-12 grid-rows-1 items-end gap-[5px]">
              {barHeights(months.values).map((bar, month) => (
                <span key={month} className={cn('rounded-[4px]', bar.peak ? 'bg-(--sc-bar-peak)' : 'bg-(--sc-bar)')} style={{ height: `${bar.height}%` }} />
              ))}
            </div>
          </div>
        )}

        <CardFooter model={model} theme={theme} className="mt-auto text-[13px]" />
      </div>
    </CardFrame>
  );
}
