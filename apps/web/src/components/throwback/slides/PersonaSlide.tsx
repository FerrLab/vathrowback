import { useTranslation } from '@/lib/i18n';
import { PersonaCard } from './PersonaCard';
import type { SlideProps } from './types';

export function PersonaSlide({ data, stats }: SlideProps) {
  const { t } = useTranslation();
  const text = t.slides.persona;

  return (
    <div className="flex flex-col items-center gap-3.5 lg:gap-5">
      <p className="animate-tb-fade text-center text-base font-medium text-tb-muted lg:text-xl">{stats.totals.flights > 0 ? text.intro : text.introAtc}</p>
      <PersonaCard data={data} stats={stats} />
    </div>
  );
}
