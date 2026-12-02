import { Plane } from 'lucide-react';
import { SlideContainer } from './SlideContainer';
import { StatCard } from './StatCard';
import { FlightAircraftRanking } from '@/types/vatsim';
import { formatDuration, getAircraftCategory } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';

interface AircraftSlideProps {
  data: FlightAircraftRanking[];
}

export function AircraftSlide({ data = [] }: AircraftSlideProps) {
  const safeData = data || [];
  const topAircraft = safeData.slice(0, 5);
  const totalFlights = safeData.reduce((sum, a) => sum + a.operations, 0);
  const totalHours = Math.round(safeData.reduce((sum, a) => sum + a.total_duration, 0) / 3600);
  const { t } = useTranslation();

  const categoryLabels: Record<string, string> = {
    'Heavy': t.aircraft.heavy,
    'Medium': t.aircraft.medium,
    'Business': t.aircraft.business,
    'General': t.aircraft.general,
    'Helicopter': t.aircraft.helicopter,
    'Other': t.aircraft.other,
  };

  return (
    <SlideContainer
      title={t.aircraft.title}
      subtitle={t.aircraft.subtitle.replace('{count}', safeData.length.toString()).replace('{hours}', totalHours.toString())}
      icon={<Plane className="w-8 h-8 text-primary" />}
    >
      <div className="space-y-4">
        {topAircraft.map((aircraft, index) => (
          <StatCard
            key={aircraft.id}
            rank={index + 1}
            title={aircraft.icao}
            value={`${aircraft.operations} ${t.summary.flights}`}
            subtitle={`${categoryLabels[getAircraftCategory(aircraft.icao)] || getAircraftCategory(aircraft.icao)} • ${formatDuration(aircraft.total_duration)}`}
            delay={index * 100}
          />
        ))}
      </div>

      {/* Aircraft category breakdown */}
      <div className="mt-8 animate-fade-in" style={{ animationDelay: '600ms' }}>
        <h3 className="text-lg font-semibold text-foreground mb-4">{t.aircraft.fleetBreakdown}</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {['Heavy', 'Medium', 'Business', 'General', 'Helicopter', 'Other'].map((category) => {
            const count = safeData.filter(a => getAircraftCategory(a.icao) === category)
              .reduce((sum, a) => sum + a.operations, 0);
            if (count === 0) return null;
            return (
              <div key={category} className="p-3 rounded-lg bg-card/30 border border-border/50 text-center">
                <p className="text-2xl font-bold text-foreground">{count}</p>
                <p className="text-xs text-muted-foreground">{categoryLabels[category]}</p>
              </div>
            );
          })}
        </div>
      </div>
    </SlideContainer>
  );
}
