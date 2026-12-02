import { fill, monthName } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { plural } from '../cardModel';
import { formatById } from '../formats';
import { CardDecor } from './decor';
import { equalColumns, fitFigure } from './layout';
import { CardFrame, CardHeader, TowerIcon, type ShareCardProps } from './parts';
import { cardTiles, pick, relabel } from './tiles';

const FORMAT = formatById('landscape');

/** Landscape, 4:3, a boarding pass: built at 720 x 540, exported at 1440 x 1080. */
export function LandscapeCard({ model, theme }: ShareCardProps) {
  const { t, language } = useTranslation();
  const copy = t.share.card;
  const { route } = model;

  const all = cardTiles(model, copy.labels);
  const figures = pick([all.flights, all.distance, all.airports, relabel(all.topType, copy.labels.type), all.sessions, all.positions], 4);

  // Without a route the pass covers the whole year: from January to December.
  const month = (number: number) => monthName(number, language, 'short').replace('.', '');
  const from = route ? route.departure : month(1);
  const to = route ? route.destination : month(12);
  const line = route ? fill(plural(route.count, copy.pass.route), { year: model.year, n: route.count }) : copy.pass.yearLine;

  return (
    <CardFrame format={FORMAT} theme={theme} className="flex flex-col gap-[22px] px-[40px] py-[34px]">
      <CardDecor format="landscape" theme={theme} />
      <CardHeader theme={theme} year={model.year} logoHeight={38} divisionLogo="h-[43px]" className="text-[13px]" />

      <div className="relative grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_190px] overflow-hidden rounded-[32px] bg-(--sc-pass) text-(--sc-pass-ink) [box-shadow:var(--sc-pass-shadow)]">
        <div className="flex min-w-0 flex-col gap-[14px] px-[24px] py-[20px]">
          <div className="flex items-center justify-between gap-[12px]">
            <span className="truncate text-[12px] font-extrabold uppercase tracking-[.16em] text-(--sc-pass-accent)">{copy.pass.title}</span>
            <span className="shrink-0 font-mono text-[12px] font-bold uppercase text-(--sc-pass-muted)">{fill(copy.pass.flight, { yy: String(model.year).slice(-2) })}</span>
          </div>

          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-[14px]">
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase text-(--sc-pass-muted)">{copy.pass.from}</span>
              <span className="max-w-[140px] truncate font-mono text-[46px] font-extrabold uppercase leading-none">{from}</span>
            </div>
            <svg aria-hidden="true" width="100%" height="40" viewBox="0 0 200 40" preserveAspectRatio="none">
              <path d="M4 34 Q 100 -8 196 34" fill="none" stroke={theme.art.passArc} strokeWidth="4" strokeLinecap="round" strokeDasharray="0 10" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-semibold uppercase text-(--sc-pass-muted)">{copy.pass.to}</span>
              <span className="max-w-[140px] truncate font-mono text-[46px] font-extrabold uppercase leading-none">{to}</span>
            </div>
          </div>

          <span className="text-[14px] font-medium text-(--sc-pass-muted)">{line}</span>

          {figures.length > 0 && (
            <div className="mt-auto grid gap-[8px] border-t-[1.5px] border-dashed border-(--sc-pass-line) pt-[14px]" style={{ gridTemplateColumns: equalColumns(figures.length) }}>
              {figures.map((figure) => (
                <div key={figure.id} className="flex min-w-0 flex-col">
                  <span className="truncate text-[11px] font-semibold uppercase text-(--sc-pass-muted)">{figure.label}</span>
                  <span className="truncate font-mono text-[24px] font-extrabold">{figure.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-[6px] border-l-2 border-dashed border-white/55 px-[18px] py-[20px] text-white [background:var(--sc-pass-stub)]">
          <span className="text-[11px] font-bold uppercase tracking-[.14em]">{copy.pass.timeOnline}</span>
          <span className="whitespace-nowrap font-extrabold leading-[0.95] tracking-[-0.04em]" style={{ fontSize: fitFigure(model.hero, 60, 150, -0.04) }}>
            {model.hero}
          </span>
          {model.archetype && <span className="text-[13px] font-semibold">{model.archetype}</span>}
          {model.atc && (
            <span className="inline-flex max-w-full items-center gap-[5px] self-start rounded-full bg-white/20 px-[9px] py-[5px] text-[12px] font-bold shadow-[inset_0_1px_0_rgba(255,255,255,.35)]">
              <TowerIcon size={13} />
              <span className="truncate">{fill(copy.pass.atc, { hours: model.atc.time })}</span>
            </span>
          )}
          <div
            aria-hidden="true"
            className="mt-auto h-[44px] shrink-0 [background:repeating-linear-gradient(90deg,#fff_0_2px,transparent_2px_4px,#fff_4px_7px,transparent_7px_9px,#fff_9px_10px,transparent_10px_13px)]"
          />
          {model.cid && <span className="font-mono text-[12px] font-bold">{fill(t.common.cid, { cid: model.cid })}</span>}
        </div>
      </div>

      <span className="relative self-end text-[13px] font-semibold text-(--sc-muted)">{t.common.site}</span>
    </CardFrame>
  );
}
