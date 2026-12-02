import { useId } from 'react';
import { cn } from '@/lib/utils';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { formatById } from '../formats';
import type { ShareTheme } from '../themes';
import { CardDecor } from './decor';
import { equalColumns } from './layout';
import { ATC_GLASS, CardFrame, CardHeader, Figure, GLASS, type ShareCardProps } from './parts';
import { cardTiles, pick, relabel } from './tiles';

const FORMAT = formatById('square');

/** Square, 1:1: built at 540 x 540, exported at 1080 x 1080. */
export function SquareCard({ model, theme }: ShareCardProps) {
  const { t } = useTranslation();
  const copy = t.share.card;

  const all = cardTiles(model, copy.labels);
  const tiles = pick(
    [
      all.flights,
      relabel(all.atc, copy.labels.onFrequency),
      !all.atc && all.airports,
      relabel(all.topType, copy.labels.mostFlown),
      relabel(all.distance, copy.labels.nmFlown),
      all.sessions,
      all.positions,
    ],
    3,
  );
  const signature = [model.cid && fill(t.common.cid, { cid: model.cid }), t.common.site].filter(Boolean).join(' · ');

  return (
    <CardFrame format={FORMAT} theme={theme} className="flex flex-col items-center gap-[14px] px-[34px] pb-[26px] pt-[30px]">
      <CardDecor format="square" theme={theme} />
      <CardHeader theme={theme} year={model.year} logoHeight={32} divisionLogo="h-[37px]" className="self-stretch text-[12px]" />

      <div className="relative flex size-[250px] shrink-0 flex-col items-center justify-center">
        <Dial theme={theme} />
        <Figure text={model.hero} size={92} maxWidth={196} tracking={-0.05} className="relative px-[0.06em] leading-[0.9]" />
        <span className="relative text-[15px] font-semibold text-(--sc-soft)">{copy.square.sub}</span>
      </div>

      {model.archetype && <span className="relative text-center text-[26px] font-extrabold leading-[1.1] tracking-[-0.01em] [text-wrap:balance]">{model.archetype}</span>}

      {tiles.length > 0 && (
        <div className="relative mt-auto grid gap-[8px] self-stretch" style={{ gridTemplateColumns: equalColumns(tiles.length) }}>
          {tiles.map((tile) => (
            <div key={tile.id} className={cn('flex min-w-0 flex-col items-center rounded-[18px] px-[12px] py-[10px]', tile.atc ? ATC_GLASS : GLASS)}>
              <span className={cn('max-w-full truncate font-mono text-[22px] font-extrabold', tile.atc && 'text-(--sc-atc-value)')}>{tile.value}</span>
              <span className={cn('max-w-full truncate text-[11px] font-semibold lowercase', tile.atc ? 'text-(--sc-atc-label)' : 'text-(--sc-muted)')}>{tile.label}</span>
            </div>
          ))}
        </div>
      )}

      <span className={cn('relative text-[12px] font-semibold text-(--sc-label)', tiles.length === 0 && 'mt-auto')}>{signature}</span>
    </CardFrame>
  );
}

/** The dotted orbit as a dial around the hours, with an aircraft flying it. */
function Dial({ theme }: { theme: ShareTheme }) {
  const gradientId = useId();
  const [from, to] = theme.art.orbit;

  return (
    <svg aria-hidden="true" width="250" height="250" viewBox="0 0 250 250" className="absolute inset-0">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <circle cx="125" cy="125" r="116" fill="none" stroke={`url(#${gradientId})`} strokeWidth="7" strokeLinecap="round" strokeDasharray="0 17" />
      <circle cx="125" cy="125" r="96" fill="none" stroke={theme.art.ring} strokeWidth="1.2" opacity="0.45" />
      <g transform="translate(206 26) rotate(45) scale(1.4)" fill={theme.art.planeFill} stroke={theme.art.planeStroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 10h4a2 2 0 0 1 0 4h-4l-4 7h-3l2 -7h-4l-2 2h-3l2 -4l-2 -4h3l2 2h4l-2 -7h3z" />
      </g>
    </svg>
  );
}
