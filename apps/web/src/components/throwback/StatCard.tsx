import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface StatCardProps {
  rank: number;
  title: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
  className?: string;
  delay?: number;
}

export function StatCard({ rank, title, value, subtitle, icon, className, delay = 0 }: StatCardProps) {
  const rankColors = [
    'from-primary to-accent border-primary/30',
    'from-accent to-chart-5 border-accent/30',
    'from-success to-primary border-success/30',
    'from-warning to-chart-5 border-warning/30',
    'from-chart-5 to-accent border-chart-5/30'
  ];

  const rankColor = rankColors[Math.min(rank - 1, rankColors.length - 1)] || rankColors[4];

  return (
    <div 
      className={cn(
        "relative group animate-slide-in opacity-0",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={cn(
        "p-4 md:p-6 rounded-lg border bg-card/50 backdrop-blur-sm transition-all duration-300",
        "hover:bg-card/80 hover:shadow-glow hover:scale-[1.02]",
        `border-l-4 bg-gradient-to-r ${rankColor.split(' ').slice(2).join(' ')}`
      )}>
        <div className="flex items-start gap-4">
          {/* Rank badge */}
          <div className={cn(
            "flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center font-bold text-lg md:text-xl",
            `bg-gradient-to-br ${rankColor.split(' ').slice(0, 2).join(' ')} text-primary-foreground`
          )}>
            #{rank}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {icon && <span className="text-primary">{icon}</span>}
              <h3 className="font-mono text-base md:text-lg font-semibold text-foreground truncate">
                {title}
              </h3>
            </div>
            <p className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent mt-1">
              {value}
            </p>
            {subtitle && (
              <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
