import { useEffect, useState } from 'react';
import { fetchDataGaps, type DataGaps } from '@/lib/gaps';
import { fill, formatNumber } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { CautionIcon } from '../primitives';
import { DataGapsDialog } from './DataGapsDialog';

/**
 * A warning across the landing page while the recap year has gaps in its flight data, with the
 * exact dates one click away.
 *
 * The data comes from StatSim, and StatSim was unavailable for some periods and has no records
 * of them. A flight flown in one of them is in no recap: members should know before they wonder
 * where a month went. The warning opens with that reason, in bold, before any number.
 * Nothing is shown when there is no gap, or when the API cannot say.
 */
export function DataGapsNotice() {
  const { t, language } = useTranslation();
  const copy = t.entry.gaps;
  const [gaps, setGaps] = useState<DataGaps | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let current = true;

    void fetchDataGaps().then((found) => {
      if (current) setGaps(found);
    });

    return () => {
      current = false;
    };
  }, []);

  if (!gaps) return null;

  const days = Math.round(gaps.hours / 24);
  const values = { hours: formatNumber(gaps.hours, language), year: gaps.year, days: formatNumber(days, language) };

  return (
    <aside aria-label={copy.label} className="relative z-10 shrink-0 animate-tb-fade border-b border-tb-amber/45 bg-tb-amber/[.16] backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[480px] items-start gap-2.5 px-5 py-2.5 lg:max-w-[1200px] lg:items-center lg:px-8">
        <CautionIcon size={20} className="mt-px shrink-0 text-tb-amber lg:mt-0" />
        <p className="text-[13px] font-medium leading-snug text-tb-soft lg:text-sm">
          {/* The reason first, and louder than the rest: the gaps are StatSim's. */}
          <strong className="font-bold text-white">{fill(copy.cause, values)}</strong>{' '}
          {/* "About 25 days" only helps once the hours are more than a day or two. */}
          {fill(days >= 2 ? copy.banner : copy.bannerShort, values)}{' '}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="cursor-pointer rounded-sm font-bold text-tb-amber underline decoration-2 underline-offset-4 transition-colors duration-150 hover:text-white"
          >
            {copy.action}
          </button>
        </p>
      </div>

      <DataGapsDialog gaps={gaps} open={open} onOpenChange={setOpen} />
    </aside>
  );
}
