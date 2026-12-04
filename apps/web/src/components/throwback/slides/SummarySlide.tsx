import { useTranslation } from '@/lib/i18n';
import { fill } from '@/lib/format';
import { PillButton, ShareIcon } from '../primitives';
import { AirspaceInvitation } from './AirspaceInvitation';
import { SummaryLogbook } from './SummaryLogbook';
import type { SlideProps } from './types';

/**
 * The last slide: the logbook page and what to do next.
 * Phones stack it, with the buttons pushed to the bottom when the slide is given the full height
 * (`flex-1` and `mt-auto`); wide screens put the page and the actions side by side.
 */
export function SummarySlide({ data, stats, onShare, onReplay, onReset }: SlideProps) {
  const { t } = useTranslation();
  const text = t.slides.summary;
  const onlyControlled = stats.totals.flights === 0 && stats.totals.atc_sessions > 0;

  return (
    <div className="flex flex-1 flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-center lg:gap-16">
      {/* On wide screens the margin keeps room for the stamp, which hangs below the page. */}
      <SummaryLogbook data={data} stats={stats} className="animate-tb-rise lg:mb-[66px] lg:w-[440px] lg:shrink-0" />

      <div className="flex flex-1 animate-tb-rise flex-col gap-3.5 [animation-delay:120ms] lg:max-w-[400px] lg:gap-6">
        <p className="hidden text-[44px] font-extrabold leading-[1.05] tracking-[-0.03em] lg:block">
          {fill(text.closing.lead, { year: data.year })} <span className="tb-text-gradient">{text.closing.accent}</span>
        </p>

        {/* Phones: the stamp overlaps this area on the right, so the note keeps clear of it. */}
        <p className="min-h-[58px] pr-[118px] text-xs leading-[1.45] text-tb-subtle lg:min-h-0 lg:pr-0 lg:text-sm">{onlyControlled ? text.footnoteAtc : text.footnote}</p>

        <div className="mt-auto flex flex-col gap-2.5 lg:mt-0">
          <PillButton variant="accent" size="lg" fullWidth onClick={onShare}>
            <ShareIcon strokeWidth={2.2} />
            {text.share}
          </PillButton>
          <div className="grid grid-cols-2 gap-2.5">
            <PillButton variant="secondary" fullWidth className="whitespace-nowrap px-3" onClick={onReplay}>
              {text.replay}
            </PillButton>
            <PillButton variant="secondary" fullWidth className="whitespace-nowrap px-3" onClick={onReset}>
              {text.reset}
            </PillButton>
          </div>
          <AirspaceInvitation className="mt-1 lg:mt-3.5" />
        </div>
      </div>
    </div>
  );
}
