import { Route, ArrowRight } from 'lucide-react';
import { SlideContainer } from './SlideContainer';
import { FlightPairRanking } from '@/types/vatsim';
import { formatDuration } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';

interface RoutesSlideProps {
  data: FlightPairRanking[];
}

export function RoutesSlide({ data = [] }: RoutesSlideProps) {
  const safeData = data || [];
  const topRoutes = safeData.slice(0, 5);
  const totalOperations = safeData.reduce((sum, r) => sum + r.operations, 0);
  const uniqueRoutes = safeData.length;
  const { t } = useTranslation();

  const gradientColors = [
    'from-primary to-accent',
    'from-accent to-chart-5',
    'from-success to-primary',
    'from-warning to-chart-5',
    'from-chart-5 to-accent'
  ];

  return (
    <SlideContainer
      title={t.routes.title}
      subtitle={t.routes.subtitle}
      icon={<Route className="w-8 h-8 text-primary" />}
    >
      <div className="space-y-4">
        {topRoutes.map((route, index) => (
          <div 
            key={route.id}
            className="animate-slide-in opacity-0"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className={cn(
              "relative p-5 rounded-lg border bg-card/50 backdrop-blur-sm",
              "hover:bg-card/80 hover:shadow-glow transition-all duration-300",
              "border-border/50"
            )}>
              {/* Route visualization */}
              <div className="flex items-center justify-between">
                {/* Departure */}
                <div className="text-center">
                  <div className={cn(
                    "w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center font-mono text-lg md:text-xl font-bold mb-2",
                    `bg-gradient-to-br ${gradientColors[index]} text-primary-foreground`
                  )}>
                    {route.departure}
                  </div>
                  <p className="text-xs text-muted-foreground">Departure</p>
                </div>

                {/* Arrow and stats */}
                <div className="flex-1 px-4 flex flex-col items-center">
                  <div className="w-full flex items-center">
                    <div className="flex-1 h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
                    <ArrowRight className="w-6 h-6 text-primary mx-2 animate-float" />
                    <div className="flex-1 h-0.5 bg-gradient-to-l from-accent/50 to-transparent" />
                  </div>
                  <div className="mt-3 text-center">
                    <p className="text-2xl font-bold text-foreground">{route.operations}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.routes.flights} • {formatDuration(route.total_duration)}
                    </p>
                  </div>
                </div>

                {/* Destination */}
                <div className="text-center">
                  <div className={cn(
                    "w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center font-mono text-lg md:text-xl font-bold mb-2",
                    `bg-gradient-to-br ${gradientColors[(index + 2) % 5]} text-primary-foreground`
                  )}>
                    {route.destination}
                  </div>
                  <p className="text-xs text-muted-foreground">Arrival</p>
                </div>
              </div>

              {/* Rank badge */}
              <div className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center font-bold text-sm">
                #{index + 1}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-8 text-center animate-fade-in" style={{ animationDelay: '600ms' }}>
        <p className="text-muted-foreground">
          You explored <span className="text-primary font-semibold">{uniqueRoutes}</span> unique routes this year!
        </p>
      </div>
    </SlideContainer>
  );
}
