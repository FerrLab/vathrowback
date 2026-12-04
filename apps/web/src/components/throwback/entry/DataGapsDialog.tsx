import * as Dialog from '@radix-ui/react-dialog';
import type { DataGaps } from '@/lib/gaps';
import { fill, formatNumber, formatUtcDay, formatUtcTime } from '@/lib/format';
import { useTranslation, type Language } from '@/lib/i18n';
import { CloseIcon, IconButton } from '../primitives';

interface DataGapsDialogProps {
  gaps: DataGaps;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * A moment as day and time (UTC). On a phone the day and the time are two lines, in every
 * row: left to wrap on their own, some rows broke and some did not.
 */
function Moment({ iso, language }: { iso: string; language: Language }) {
  return (
    <>
      <span className="block whitespace-nowrap sm:inline">{formatUtcDay(iso, language)}</span> <span className="whitespace-nowrap">{formatUtcTime(iso)}</span>
    </>
  );
}

/** The exact periods without flight data, opened from the warning on the landing page. */
export function DataGapsDialog({ gaps, open, onOpenChange }: DataGapsDialogProps) {
  const { t, language } = useTranslation();
  const copy = t.entry.gaps;
  const hours = formatNumber(gaps.hours, language);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/*
          The overlay scrolls and the panel has auto margins: centred while it fits, and from
          the top when the list is longer than the screen, so its first rows stay in reach.
        */}
        <Dialog.Overlay className="fixed inset-0 z-50 flex animate-tb-fade overflow-y-auto bg-tb-navy/80 p-4 backdrop-blur-sm">
          <Dialog.Content className="tb-glass-indigo m-auto flex w-full max-w-[560px] animate-tb-pop flex-col gap-4 rounded-[28px] p-5 text-white lg:p-7">
            <div className="flex items-start justify-between gap-3">
              <Dialog.Title className="text-[22px] font-extrabold leading-tight tracking-[-0.01em] lg:text-[26px]">{fill(copy.title, { year: gaps.year })}</Dialog.Title>
              <Dialog.Close asChild>
                <IconButton label={copy.close} className="-mr-2 -mt-2 shrink-0">
                  <CloseIcon />
                </IconButton>
              </Dialog.Close>
            </div>

            <Dialog.Description className="text-[15px] leading-normal text-tb-soft">{copy.lead}</Dialog.Description>

            <table className="w-full border-collapse font-mono text-[13px] lg:text-sm">
              <thead>
                <tr className="text-left font-sans text-xs font-semibold text-tb-muted">
                  <th scope="col" className="pb-1.5 font-semibold">
                    {copy.from}
                  </th>
                  <th scope="col" className="pb-1.5 font-semibold">
                    {copy.to}
                  </th>
                  <th scope="col" className="pb-1.5 text-right font-semibold">
                    {copy.duration}
                  </th>
                </tr>
              </thead>
              <tbody>
                {gaps.gaps.map((gap) => (
                  <tr key={gap.from} className="border-t border-white/[.12]">
                    <td className="py-1.5 pr-2">
                      <Moment iso={gap.from} language={language} />
                    </td>
                    <td className="py-1.5 pr-2">
                      <Moment iso={gap.to} language={language} />
                    </td>
                    <td className="py-1.5 text-right font-bold">{formatNumber(gap.hours, language)} h</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-white/30 font-sans font-bold">
                  <td colSpan={2} className="pt-2">
                    {gaps.gaps.length === 1 ? copy.totalOne : fill(copy.total, { n: formatNumber(gaps.gaps.length, language) })}
                  </td>
                  <td className="pt-2 text-right font-mono">{hours} h</td>
                </tr>
              </tfoot>
            </table>

            <p className="text-[13px] font-medium text-tb-muted">{copy.utc}</p>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
