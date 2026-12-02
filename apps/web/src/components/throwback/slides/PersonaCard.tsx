import type { ThrowbackData, ThrowbackStats } from '@/types/throwback';
import { useTranslation } from '@/lib/i18n';
import { fill, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { PersonaArt } from './PersonaArt';

/** The rank badge needs a crowd: "top 50%" of two members says nothing. */
const MIN_RANKED = 20;

/** The gradient frame is twice as wide as the card and repeats, so sliding it by its width loops without a seam. */
const SHINE = `
@keyframes tb-persona-shine { from { background-position: 0% 50%; } to { background-position: 200% 50%; } }
.tb-persona-shine { background-size: 200% 100%; animation: tb-persona-shine 6s linear infinite; }
`;

interface PersonaCardProps {
  data: ThrowbackData;
  stats: ThrowbackStats;
  className?: string;
}

/** The collectible archetype card: number, rank, illustration, name and three traits. */
export function PersonaCard({ data, stats, className }: PersonaCardProps) {
  const { t, language } = useTranslation();
  const text = t.slides.persona;
  const { key, night_share: nightShare, avg_leg_nm: avgLeg, hub } = stats.archetype;
  // An archetype added to the API before this app has its texts falls back to the default one.
  const archetype = t.archetypes[key] ?? t.archetypes.line_captain;
  const percentile = data.percentile && data.percentile.of >= MIN_RANKED ? data.percentile : null;

  // A trait without a value (a controller has no average leg) leaves its chip out.
  const nightPercent = Math.round((nightShare ?? 0) * 100);
  const legNm = Math.round(avgLeg ?? 0);
  const traits: { label: string; value: string }[] = [];
  if (nightPercent > 0) traits.push({ label: text.night, value: `${nightPercent}%` });
  if (legNm > 0) traits.push({ label: text.avgLeg, value: `${formatNumber(legNm, language)}${t.common.nm}` });
  if (hub) traits.push({ label: text.hub, value: hub });

  return (
    <article className={cn('w-[300px] max-w-[calc(100%-24px)] -rotate-2 animate-tb-pop lg:w-[340px]', className)}>
      <style href="tb-persona-shine" precedence="medium">
        {SHINE}
      </style>
      <div className="tb-persona-shine rounded-3xl bg-[linear-gradient(110deg,var(--color-tb-blue),var(--color-tb-green),var(--color-tb-mint),var(--color-tb-blue))] p-1 shadow-[0_24px_50px_rgba(0,0,0,.45)]">
        <div className="flex flex-col gap-2.5 rounded-[20px] bg-tb-deep p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold leading-[1.2] text-tb-mint">{fill(text.number, { n: String(data.cid).slice(-3).padStart(3, '0'), year: data.year })}</span>
            {percentile && (
              <span className="rounded-full bg-tb-green px-[9px] py-[3px] text-[11px] font-extrabold uppercase leading-[1.2] tracking-[.08em] text-tb-navy">{fill(text.top, { n: percentile.top_percent })}</span>
            )}
          </div>

          <PersonaArt archetype={key} />

          <div className="flex flex-col gap-0.5">
            <h1 className="text-[26px] font-extrabold leading-[1.05] tracking-[-0.02em]">{archetype.name}</h1>
            <p className="text-[13px] leading-[1.4] text-tb-muted">{archetype.blurb}</p>
          </div>

          {traits.length > 0 && (
            <dl className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${traits.length}, minmax(0, 1fr))` }}>
              {traits.map((trait) => (
                <div key={trait.label} className="flex min-w-0 flex-col rounded-[10px] bg-white/6 p-2">
                  <dt className="truncate text-[10px] font-semibold uppercase leading-[1.2] text-tb-subtle">{trait.label}</dt>
                  <dd className="truncate font-mono text-[17px] font-extrabold leading-[1.2]">{trait.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </article>
  );
}
