import { useId } from 'react';
import { cn } from '@/lib/utils';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type { CardRoute } from '../cardModel';
import { formatById } from '../formats';
import type { ShareTheme } from '../themes';
import { CardDecor } from './decor';
import { completeRows, SPAN_CLASS } from './layout';
import { ArchetypeIcon, ATC_GLASS, CardFooter, CardFrame, CardHeader, Figure, GLASS, RouteCodes, TileLabel, type ShareCardProps } from './parts';
import { cardTiles, pick, relabel } from './tiles';

const FORMAT = formatById('story');

/** Story, 9:16: built at 540 x 960, exported at 1080 x 1920. */
export function StoryCard({ model, theme }: ShareCardProps) {
  const { t } = useTranslation();
  const copy = t.share.card;
  const division = theme.brand === 'vatbrz';

  const all = cardTiles(model, copy.labels);
  const tiles = completeRows(
    pick(
      [
        all.flights,
        relabel(all.distance, copy.labels.nmFlown),
        all.airports,
        relabel(all.atc, copy.labels.onFrequency, { span: 2 }),
        !all.atc && all.countries,
        !all.atc && all.types,
        !all.flights && all.sessions,
        all.topType,
      ],
      6,
    ),
    3,
  );

  const daysLine = model.flights === 0 && model.atc ? copy.story.daysAtc : copy.story.days;
  const line = model.days === null ? copy.story.short : fill(daysLine, { days: model.days });

  return (
    <CardFrame format={FORMAT} theme={theme} className="flex flex-col gap-[22px] px-[40px] pb-[80px] pt-[68px]">
      <CardDecor format="story" theme={theme} route={model.route} />
      <CardHeader theme={theme} year={model.year} logoHeight={46} divisionLogo="h-[52px]" className="text-[14px]" />

      {/* Centred between header and footer: the card stays balanced when a block is hidden. */}
      <div className="relative flex min-h-0 flex-1 flex-col justify-center gap-[22px]">
        <div className="mt-[14px] flex flex-col gap-[4px]">
          <span className="text-[22px] font-medium text-(--sc-soft)">{division ? copy.story.kickerBrz : copy.story.kicker}</span>
          <Figure text={model.hero} size={156} maxWidth={456} tracking={-0.055} className="leading-[0.9]" />
          <span className="text-[20px] font-semibold">{line}</span>
        </div>

        {(model.archetype || model.topPercent !== null) && (
          <div className={cn('flex items-center gap-[14px] rounded-[28px] px-[18px] py-[16px]', GLASS)}>
            {division ? (
              <span className="size-[12px] shrink-0 rounded-full bg-brz-green shadow-[0_0_0_6px_rgba(13,219,110,.2)]" />
            ) : (
              <span className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-(--sc-icon-bg) text-(--sc-icon-text)">
                <ArchetypeIcon archetype={model.archetypeKey} size={28} />
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-col">
              {model.archetype && <span className="text-[24px] font-extrabold leading-[1.1] [text-wrap:balance]">{model.archetype}</span>}
              {model.topPercent !== null && <span className="text-[16px] font-medium text-(--sc-muted)">{fill(copy.topPercentLong, { n: model.topPercent })}</span>}
            </div>
          </div>
        )}

        {tiles.length > 0 && (
          <div className="grid grid-cols-3 gap-[10px]">
            {tiles.map((tile) => (
              <div key={tile.id} className={cn('flex min-w-0 flex-col rounded-[24px] p-[14px]', tile.atc ? ATC_GLASS : GLASS, SPAN_CLASS[tile.span ?? 1])}>
                <TileLabel tile={tile} iconSize={14} className="gap-[6px] text-[12px] font-bold uppercase tracking-[.08em]" />
                <span className={cn('flex min-w-0 items-baseline gap-[10px] font-mono text-[32px] font-extrabold', tile.atc && 'text-(--sc-atc-value)')}>
                  <span className={tile.detail ? 'shrink-0' : 'truncate'}>{tile.value}</span>
                  {tile.detail && <span className="truncate text-[17px] font-bold text-(--sc-atc-sub)">· {tile.detail}</span>}
                </span>
              </div>
            ))}
          </div>
        )}

        {model.route && (division ? <TicketStrip route={model.route} label={copy.labels.onRepeat} /> : <ArcStrip route={model.route} theme={theme} label={copy.labels.onRepeat} />)}
      </div>

      <CardFooter model={model} theme={theme} className="text-[16px]" />
    </CardFrame>
  );
}

/** "On repeat": the most flown route as a dotted arc between the two airports. */
function ArcStrip({ route, theme, label }: { route: CardRoute; theme: ShareTheme; label: string }) {
  const gradientId = useId();
  const [from, to] = theme.art.orbit;

  return (
    <div className={cn('flex flex-col gap-[4px] rounded-[28px] px-[20px] pb-[18px] pt-[16px]', GLASS)}>
      <span className="text-[12px] font-bold uppercase tracking-[.14em] text-(--sc-accent)">{label}</span>
      <svg aria-hidden="true" viewBox="0 0 420 58" className="h-[58px] w-full">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <path d="M14 50 Q 210 -18 406 50" fill="none" stroke={`url(#${gradientId})`} strokeWidth="6" strokeLinecap="round" strokeDasharray="0 14" />
        <circle cx="14" cy="50" r="7" fill={theme.art.routeFrom} />
        <circle cx="406" cy="50" r="7" fill={theme.art.routeTo} />
      </svg>
      <div className="flex items-baseline justify-between gap-[12px]">
        <span className="truncate font-mono text-[38px] font-extrabold leading-none">{route.departure}</span>
        <span className="shrink-0 font-mono text-[26px] font-extrabold text-(--sc-accent)">×{route.count}</span>
        <span className="truncate font-mono text-[38px] font-extrabold leading-none">{route.destination}</span>
      </div>
    </div>
  );
}

/** The division version of the route strip: a white ticket with the count on a yellow tag. */
function TicketStrip({ route, label }: { route: CardRoute; label: string }) {
  return (
    <div className="flex items-center justify-between gap-[12px] rounded-[26px] bg-white px-[20px] py-[16px] text-brz-navy shadow-[inset_0_1px_0_#fff,0_16px_36px_rgba(2,4,20,.4)]">
      <div className="flex min-w-0 flex-col">
        <span className="text-[12px] font-bold uppercase tracking-[.14em] text-[#586691]">{label}</span>
        <RouteCodes departure={route.departure} destination={route.destination} arrowSize={26} className="gap-[10px] text-[34px] leading-[1.1]" />
      </div>
      <span className="shrink-0 rounded-full bg-brz-yellow px-[12px] py-[6px] font-mono text-[20px] font-extrabold">×{route.count}</span>
    </div>
  );
}
