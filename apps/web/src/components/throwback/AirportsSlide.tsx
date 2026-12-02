import { MapPin, PlaneTakeoff, PlaneLanding } from 'lucide-react';
import { SlideContainer } from './SlideContainer';
import { DepartureRanking, ArrivalRanking } from '@/types/vatsim';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';

interface AirportsSlideProps {
  departures: DepartureRanking[];
  arrivals: ArrivalRanking[];
}

function AirportItem({ 
  icao, 
  count, 
  type, 
  rank, 
  delay,
  depsLabel,
  arrsLabel,
}: { 
  icao: string; 
  count: number; 
  type: 'departure' | 'arrival'; 
  rank: number;
  delay: number;
  depsLabel: string;
  arrsLabel: string;
}) {
  return (
    <div 
      className="flex items-center gap-3 p-3 rounded-lg bg-card/30 border border-border/50 animate-slide-in opacity-0 hover:bg-card/50 transition-colors"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
        type === 'departure' ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"
      )}>
        {rank}
      </div>
      <div className="flex-1">
        <span className="font-mono text-lg font-semibold text-foreground">{icao}</span>
      </div>
      <div className="text-right">
        <span className="text-xl font-bold text-foreground">{count}</span>
        <span className="text-sm text-muted-foreground ml-1">
          {type === 'departure' ? depsLabel : arrsLabel}
        </span>
      </div>
    </div>
  );
}

export function AirportsSlide({ departures = [], arrivals = [] }: AirportsSlideProps) {
  const safeDepartures = departures || [];
  const safeArrivals = arrivals || [];
  const { t } = useTranslation();
  
  const topDepartures = safeDepartures.slice(0, 5);
  const topArrivals = safeArrivals.slice(0, 5);
  const totalDepartures = safeDepartures.reduce((sum, d) => sum + d.departures, 0);
  const totalArrivals = safeArrivals.reduce((sum, a) => sum + a.arrivals, 0);
  const uniqueAirports = new Set([...safeDepartures.map(d => d.icao), ...safeArrivals.map(a => a.icao)]).size;

  return (
    <SlideContainer
      title={t.airports.title}
      subtitle={t.airports.subtitle.replace('{count}', uniqueAirports.toString())}
      icon={<MapPin className="w-8 h-8 text-primary" />}
    >
      <div className="grid md:grid-cols-2 gap-8">
        {/* Departures */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <PlaneTakeoff className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">{t.airports.topDepartures}</h3>
          </div>
          <div className="space-y-2">
            {topDepartures.map((dep, index) => (
              <AirportItem
                key={dep.id}
                icao={dep.icao}
                count={dep.departures}
                type="departure"
                rank={index + 1}
                delay={index * 80}
                depsLabel={t.airports.deps}
                arrsLabel={t.airports.arrs}
              />
            ))}
          </div>
        </div>

        {/* Arrivals */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <PlaneLanding className="w-5 h-5 text-accent" />
            <h3 className="text-lg font-semibold text-foreground">{t.airports.topArrivals}</h3>
          </div>
          <div className="space-y-2">
            {topArrivals.map((arr, index) => (
              <AirportItem
                key={arr.id}
                icao={arr.icao}
                count={arr.arrivals}
                type="arrival"
                rank={index + 1}
                delay={index * 80 + 400}
                depsLabel={t.airports.deps}
                arrsLabel={t.airports.arrs}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-3 gap-4 animate-fade-in" style={{ animationDelay: '800ms' }}>
        <div className="text-center p-4 rounded-lg bg-card/30 border border-border/50">
          <p className="text-3xl font-bold text-primary">{uniqueAirports}</p>
          <p className="text-sm text-muted-foreground">{t.airports.airports}</p>
        </div>
        <div className="text-center p-4 rounded-lg bg-card/30 border border-border/50">
          <p className="text-3xl font-bold text-accent">{totalDepartures}</p>
          <p className="text-sm text-muted-foreground">{t.airports.takeoffs}</p>
        </div>
        <div className="text-center p-4 rounded-lg bg-card/30 border border-border/50">
          <p className="text-3xl font-bold text-success">{totalArrivals}</p>
          <p className="text-sm text-muted-foreground">{t.airports.landings}</p>
        </div>
      </div>
    </SlideContainer>
  );
}
