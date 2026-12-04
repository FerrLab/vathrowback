import { cn } from '@/lib/utils';
import { AIRSPACE_URL } from '@/lib/contact';
import { useTranslation } from '@/lib/i18n';
import { ArrowUpIcon } from '../primitives';
import { Interpolate } from '../RichText';

/**
 * The last word of the recap: an invitation to Airspace, FerrLab's platform to run a virtual
 * airline. One quiet card under the buttons, so it never competes with "Share my recap".
 * The whole card is the link, and it opens in a new tab so the recap stays where it is.
 */
export function AirspaceInvitation({ className }: { className?: string }) {
  const { t } = useTranslation();
  const copy = t.slides.summary.airspace;

  return (
    <a
      href={AIRSPACE_URL}
      target="_blank"
      rel="noopener"
      className={cn(
        'group flex items-center gap-3 rounded-2xl border border-white/[.14] bg-white/[.05] px-4 py-3 text-left transition-colors duration-150 hover:border-tb-mint/50 hover:bg-white/[.09]',
        className,
      )}
    >
      <span className="min-w-0 flex-1 text-[13px] leading-snug text-tb-muted lg:text-sm">
        <strong className="font-bold text-white">{copy.lead}</strong>{' '}
        <Interpolate text={copy.body} values={{ airspace: <strong className="font-bold text-tb-mint">{copy.name}</strong> }} />
        <span className="sr-only"> ({copy.opens})</span>
      </span>
      {/* An arrow that points up and to the right: out of the recap. */}
      <ArrowUpIcon size={18} aria-hidden="true" className="shrink-0 rotate-45 text-tb-subtle transition-colors duration-150 group-hover:text-tb-mint" />
    </a>
  );
}
