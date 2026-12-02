import { cn } from '@/lib/utils';
import { THROWBACK_YEAR } from '@/lib/edition';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { ArrowUpIcon, PlaneIcon, ShareIcon } from '../primitives';
import { CalendarIcon, GlobeIcon, MoonIcon } from './icons';

/** The six cards of "New this year". Titles and texts are in the entry slice under the same id. */
const FEATURES = [
  { id: 'distance', icon: GlobeIcon },
  { id: 'rhythm', icon: CalendarIcon },
  { id: 'archetype', icon: MoonIcon },
  { id: 'game', icon: PlaneIcon },
  { id: 'compare', icon: ArrowUpIcon },
  { id: 'share', icon: ShareIcon },
] as const;

/** The five share sizes, drawn to scale. */
const FORMATS = [
  { id: 'story', ratio: '9:16', shape: 'h-48 w-[108px] border border-white/20 bg-linear-170 from-tb-indigo to-tb-navy' },
  { id: 'feed', ratio: '4:5', shape: 'h-[180px] w-36 bg-white' },
  { id: 'square', ratio: '1:1', shape: 'size-40 border border-white/20 bg-radial from-tb-indigo to-tb-navy' },
  { id: 'pass', ratio: '4:3', shape: 'h-[150px] w-[200px] bg-[linear-gradient(150deg,#1C6BA3,#1A7F55)]' },
  { id: 'wide', ratio: '16:9', shape: 'h-[135px] w-60 border border-white/20 bg-tb-deep' },
] as const;

const SECTION = 'scroll-mt-8 flex-col pb-[88px]';

/** "New this year": what this edition adds. Desktop only. */
export function WhatsNew({ className }: { className?: string }) {
  const { t } = useTranslation();
  const copy = t.entry.landing.whatsNew;

  return (
    <section id="new" aria-labelledby="new-title" className={cn(SECTION, 'gap-7', className)}>
      <div className="flex flex-col gap-2">
        <span className="tb-eyebrow text-[13px] tracking-[.16em] text-tb-mint">{copy.eyebrow}</span>
        <h2 id="new-title" className="text-[44px] font-extrabold leading-[1.05] tracking-[-0.03em]">
          {copy.title}
        </h2>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
        {FEATURES.map(({ id, icon: FeatureIcon }, index) => (
          <li key={id} className="tb-glass flex flex-col gap-2 rounded-[28px] p-[22px]">
            <FeatureIcon size={28} strokeWidth={2} className={index % 2 === 0 ? 'text-tb-sky' : 'text-tb-mint'} />
            {/* The comparison card names last year. */}
            <h3 className="text-xl font-bold">{fill(copy[id].title, { year: THROWBACK_YEAR - 1 })}</h3>
            <p className="text-[15px] leading-normal text-tb-muted">{copy[id].text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "One recap, every format": the share sizes side by side. Desktop only. */
export function Formats({ className }: { className?: string }) {
  const { t } = useTranslation();
  const copy = t.entry.landing.formats;

  return (
    <section id="formats" aria-labelledby="formats-title" className={cn(SECTION, 'gap-6', className)}>
      <h2 id="formats-title" className="text-4xl font-extrabold leading-[1.1] tracking-[-0.03em]">
        {copy.title}
      </h2>
      <ul className="flex flex-wrap items-end gap-5">
        {FORMATS.map(({ id, ratio, shape }) => (
          <li key={id} className="flex flex-col items-center gap-2">
            <div aria-hidden="true" className={cn('rounded-xl', shape)} />
            <span className="font-mono text-sm font-bold">{ratio}</span>
            <span className="text-xs font-medium text-tb-muted">{copy[id]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
