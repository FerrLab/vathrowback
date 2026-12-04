import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { fetchRecapTotals, type RecapTotals as Totals } from '@/lib/totals';
import { formatNumber } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';

/**
 * What this year's recaps add up to so far: recaps served, and the flights and hours online
 * they cover. A quiet row under the CID form, so a visitor sees that others came before them.
 *
 * Nothing is shown until the numbers arrive, while no recap has been served, or when the API
 * cannot say.
 */
export function RecapTotals({ className }: { className?: string }) {
  const { t, language } = useTranslation();
  const copy = t.entry.landing.totals;
  const [totals, setTotals] = useState<Totals | null>(null);

  useEffect(() => {
    let current = true;

    void fetchRecapTotals().then((found) => {
      if (current) setTotals(found);
    });

    return () => {
      current = false;
    };
  }, []);

  if (!totals) return null;

  const figures = [
    { value: totals.recaps, label: totals.recaps === 1 ? copy.recapsOne : copy.recapsOther },
    { value: totals.flights, label: totals.flights === 1 ? copy.flightsOne : copy.flightsOther },
    { value: totals.hoursOnline, label: totals.hoursOnline === 1 ? copy.hoursOne : copy.hoursOther },
  ];

  return (
    <dl aria-label={copy.label} className={cn('grid animate-tb-fade grid-cols-3 gap-3 border-t border-white/[.12] pt-4 lg:flex lg:gap-10 lg:pt-5', className)}>
      {figures.map((figure) => (
        // The value is read first, so it stands above its name: the name comes first only in the
        // markup. `justify-end` keeps the values on one line when a name next door wraps.
        <div key={figure.label} className="flex min-w-0 flex-col-reverse justify-end gap-0.5">
          <dt className="text-xs leading-snug text-tb-muted lg:text-[13px]">{figure.label}</dt>
          <dd className="text-[19px] font-extrabold leading-tight tracking-[-0.02em] text-white lg:text-[26px]">{formatNumber(figure.value, language)}</dd>
        </div>
      ))}
    </dl>
  );
}
