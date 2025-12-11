import { useEffect, useState } from 'react';
import { Trophy, Plane, Radio, MapPin, Route, Star, Sparkles } from 'lucide-react';
import { SlideContainer } from './SlideContainer';
import { ThrowbackData } from '@/types/vatsim';
import { formatDuration } from '@/lib/format';
import { cn } from '@/lib/utils';

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  rotation: number;
  color: string;
  size: number;
  delay: number;
}

function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const colors = [
      'hsl(var(--primary))',
      'hsl(var(--accent))',
      'hsl(var(--success))',
      'hsl(var(--warning))',
      'hsl(195, 100%, 50%)', // VATSIM cyan
      'hsl(156, 63%, 44%)', // VATSIM green
    ];

    const newPieces: ConfettiPiece[] = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -10 - Math.random() * 20,
      rotation: Math.random() * 360,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 8 + Math.random() * 12,
      delay: Math.random() * 2,
    }));

    setPieces(newPieces);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute animate-confetti-fall"
          style={{
            left: `${piece.x}%`,
            top: `${piece.y}%`,
            width: piece.size,
            height: piece.size * 0.6,
            backgroundColor: piece.color,
            transform: `rotate(${piece.rotation}deg)`,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${3 + Math.random() * 2}s`,
            borderRadius: '2px',
          }}
        />
      ))}
      {/* Sparkle effects */}
      {Array.from({ length: 15 }).map((_, i) => (
        <Sparkles
          key={`sparkle-${i}`}
          className="absolute text-warning animate-sparkle"
          style={{
            left: `${10 + Math.random() * 80}%`,
            top: `${10 + Math.random() * 80}%`,
            width: 16 + Math.random() * 16,
            height: 16 + Math.random() * 16,
            animationDelay: `${Math.random() * 3}s`,
          }}
        />
      ))}
    </div>
  );
}

interface SummarySlideProps {
  data: ThrowbackData;
}

export function SummarySlide({ data }: SummarySlideProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    // Trigger confetti after a short delay
    const timer = setTimeout(() => setShowConfetti(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const totalAtcTime = (data.atc_session_rankings || []).reduce((sum, s) => sum + s.total_duration, 0);
  const totalSessions = (data.atc_session_rankings || []).reduce((sum, s) => sum + s.sessions, 0);
  const totalFlights = (data.flight_aircraft_ranking || []).reduce((sum, a) => sum + a.operations, 0);
  const totalFlightTime = (data.flight_aircraft_ranking || []).reduce((sum, a) => sum + a.total_duration, 0);
  const uniqueAirports = new Set([
    ...(data.flight_departure_airport_ranking || []).map(d => d.icao),
    ...(data.flight_destination_airport_ranking || []).map(a => a.icao)
  ]).size;
  const uniqueRoutes = (data.flight_pair_ranking || []).length;
  const uniqueAircraft = (data.flight_aircraft_ranking || []).length;

  const topPosition = (data.atc_session_rankings || [])[0];
  const topAircraft = (data.flight_aircraft_ranking || [])[0];
  const topRoute = (data.flight_pair_ranking || [])[0];

  const highlights = [
    { icon: Radio, label: 'ATC Time', value: formatDuration(totalAtcTime), color: 'text-primary' },
    { icon: Plane, label: 'Flights', value: totalFlights.toString(), color: 'text-accent' },
    { icon: MapPin, label: 'Airports', value: uniqueAirports.toString(), color: 'text-success' },
    { icon: Route, label: 'Routes', value: uniqueRoutes.toString(), color: 'text-warning' },
  ];

  return (
    <>
      {showConfetti && <Confetti />}
      <SlideContainer
        title="Your Year in Review"
        subtitle={`CID ${data.cid} - What a year on the virtual skies!`}
        icon={<Trophy className="w-8 h-8 text-warning" />}
      >
        {/* Main stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {highlights.map((stat, index) => (
            <div 
              key={stat.label}
              className="p-4 rounded-xl bg-card/40 border border-border/50 text-center animate-scale-in backdrop-blur-sm"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <stat.icon className={cn("w-6 h-6 mx-auto mb-2", stat.color)} />
              <p className={cn("text-2xl md:text-3xl font-bold", stat.color)}>{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Top achievements */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <Star className="w-5 h-5 text-warning" />
            Your Top Achievements
          </h3>
          
          <div className="grid md:grid-cols-3 gap-4">
            {topPosition && (
              <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 animate-fade-in" style={{ animationDelay: '400ms' }}>
                <Radio className="w-5 h-5 text-primary mb-2" />
                <p className="text-sm text-muted-foreground">Favorite Position</p>
                <p className="text-xl font-bold text-foreground font-mono">{topPosition.callsign}</p>
                <p className="text-xs text-primary">{formatDuration(topPosition.total_duration)} • {topPosition.sessions} sessions</p>
              </div>
            )}
            
            {topAircraft && (
              <div className="p-4 rounded-xl bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 animate-fade-in" style={{ animationDelay: '500ms' }}>
                <Plane className="w-5 h-5 text-accent mb-2" />
                <p className="text-sm text-muted-foreground">Most Flown Aircraft</p>
                <p className="text-xl font-bold text-foreground font-mono">{topAircraft.icao}</p>
                <p className="text-xs text-accent">{topAircraft.operations} flights • {formatDuration(topAircraft.total_duration)}</p>
              </div>
            )}
            
            {topRoute && (
              <div className="p-4 rounded-xl bg-gradient-to-br from-warning/10 to-warning/5 border border-warning/20 animate-fade-in" style={{ animationDelay: '600ms' }}>
                <Route className="w-5 h-5 text-warning mb-2" />
                <p className="text-sm text-muted-foreground">Favorite Route</p>
                <p className="text-xl font-bold text-foreground font-mono">{topRoute.departure} → {topRoute.destination}</p>
                <p className="text-xs text-warning">{topRoute.operations} times • {formatDuration(topRoute.total_duration)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Extended stats */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 animate-fade-in" style={{ animationDelay: '700ms' }}>
          <div className="p-3 rounded-lg bg-card/20 border border-border/30 text-center">
            <p className="text-xl font-bold text-foreground">{totalSessions}</p>
            <p className="text-xs text-muted-foreground">ATC Sessions</p>
          </div>
          <div className="p-3 rounded-lg bg-card/20 border border-border/30 text-center">
            <p className="text-xl font-bold text-foreground">{formatDuration(totalFlightTime)}</p>
            <p className="text-xs text-muted-foreground">Flight Time</p>
          </div>
          <div className="p-3 rounded-lg bg-card/20 border border-border/30 text-center">
            <p className="text-xl font-bold text-foreground">{uniqueAircraft}</p>
            <p className="text-xs text-muted-foreground">Aircraft Types</p>
          </div>
          <div className="p-3 rounded-lg bg-card/20 border border-border/30 text-center">
            <p className="text-xl font-bold text-foreground">{(data.atc_session_rankings || []).length}</p>
            <p className="text-xs text-muted-foreground">ATC Positions</p>
          </div>
        </div>

        {/* Footer message */}
        <div className="mt-8 text-center animate-fade-in" style={{ animationDelay: '800ms' }}>
          <p className="text-lg text-muted-foreground">
            Thanks for being part of <span className="text-primary font-semibold">VATSIM</span> in 2024!
          </p>
          <p className="text-sm text-muted-foreground/70 mt-2">See you in the skies next year ✈️</p>
        </div>
      </SlideContainer>
    </>
  );
}
