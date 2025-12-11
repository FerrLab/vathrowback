import { Radio } from 'lucide-react';
import { SlideContainer } from './SlideContainer';
import { StatCard } from './StatCard';
import { ATCSessionRanking } from '@/types/vatsim';
import { formatDuration, getPositionType } from '@/lib/format';

interface ControllerSlideProps {
  data: ATCSessionRanking[];
}

export function ControllerSlide({ data }: ControllerSlideProps) {
  const topPositions = data.slice(0, 5);
  const totalHours = Math.round(data.reduce((sum, pos) => sum + pos.total_duration, 0) / 3600);
  const totalSessions = data.reduce((sum, pos) => sum + pos.sessions, 0);

  return (
    <SlideContainer
      title="Your Tower of Control"
      subtitle={`${totalHours} hours across ${totalSessions} sessions - you kept the skies safe!`}
      icon={<Radio className="w-8 h-8 text-primary" />}
    >
      <div className="space-y-4">
        {topPositions.map((pos, index) => (
          <StatCard
            key={pos.id}
            rank={index + 1}
            title={pos.callsign}
            value={formatDuration(pos.total_duration)}
            subtitle={`${getPositionType(pos.callsign)} • ${pos.sessions} sessions`}
            delay={index * 100}
          />
        ))}
      </div>

      {/* Summary stats */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in" style={{ animationDelay: '600ms' }}>
        <div className="text-center p-4 rounded-lg bg-card/30 border border-border/50">
          <p className="text-3xl font-bold text-primary">{data.length}</p>
          <p className="text-sm text-muted-foreground">Positions</p>
        </div>
        <div className="text-center p-4 rounded-lg bg-card/30 border border-border/50">
          <p className="text-3xl font-bold text-accent">{totalSessions}</p>
          <p className="text-sm text-muted-foreground">Sessions</p>
        </div>
        <div className="text-center p-4 rounded-lg bg-card/30 border border-border/50">
          <p className="text-3xl font-bold text-success">{totalHours}h</p>
          <p className="text-sm text-muted-foreground">Total Time</p>
        </div>
        <div className="text-center p-4 rounded-lg bg-card/30 border border-border/50">
          <p className="text-3xl font-bold text-warning">{Math.round(totalHours / data.length)}h</p>
          <p className="text-sm text-muted-foreground">Avg/Position</p>
        </div>
      </div>
    </SlideContainer>
  );
}
