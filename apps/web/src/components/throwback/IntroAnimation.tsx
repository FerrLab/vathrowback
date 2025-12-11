import { useEffect, useState } from 'react';
import { Plane, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';

interface IntroAnimationProps {
  cid: string;
  onComplete: () => void;
}

export function IntroAnimation({ cid, onComplete }: IntroAnimationProps) {
  const [phase, setPhase] = useState<'planes' | 'tower' | 'reveal' | 'done'>('planes');

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase('tower'), 1500),
      setTimeout(() => setPhase('reveal'), 3000),
      setTimeout(() => {
        setPhase('done');
        onComplete();
      }, 4500),
    ];

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-background z-50 flex items-center justify-center overflow-hidden">
      {/* Background radar effect */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.05)_0%,_transparent_50%)]" />
        {phase !== 'done' && (
          <>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-primary/10 rounded-full animate-ping" style={{ animationDuration: '3s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-primary/20 rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '0.5s' }} />
          </>
        )}
      </div>

      {/* Flying planes - Phase 1 */}
      {(phase === 'planes' || phase === 'tower') && (
        <>
          {/* Plane 1 - Top left to center */}
          <div 
            className={cn(
              "absolute transition-all duration-1000 ease-out",
              phase === 'planes' ? "-top-20 -left-20" : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            )}
          >
            <Plane 
              className={cn(
                "w-12 h-12 text-primary transform -rotate-45 transition-all duration-1000",
                phase === 'tower' && "opacity-0 scale-50"
              )} 
            />
          </div>

          {/* Plane 2 - Top right to center */}
          <div 
            className={cn(
              "absolute transition-all duration-1000 ease-out delay-200",
              phase === 'planes' ? "-top-20 right-20" : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            )}
          >
            <Plane 
              className={cn(
                "w-10 h-10 text-accent transform rotate-[135deg] transition-all duration-1000",
                phase === 'tower' && "opacity-0 scale-50"
              )} 
            />
          </div>

          {/* Plane 3 - Bottom right to center */}
          <div 
            className={cn(
              "absolute transition-all duration-1000 ease-out delay-300",
              phase === 'planes' ? "bottom-20 -right-20" : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            )}
          >
            <Plane 
              className={cn(
                "w-8 h-8 text-primary/70 transform rotate-[225deg] transition-all duration-1000",
                phase === 'tower' && "opacity-0 scale-50"
              )} 
            />
          </div>

          {/* Plane 4 - Bottom left */}
          <div 
            className={cn(
              "absolute transition-all duration-1000 ease-out delay-400",
              phase === 'planes' ? "-bottom-20 left-40" : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            )}
          >
            <Plane 
              className={cn(
                "w-6 h-6 text-accent/70 transform -rotate-45 transition-all duration-1000",
                phase === 'tower' && "opacity-0 scale-50"
              )} 
            />
          </div>
        </>
      )}

      {/* Tower emitting signals - Phase 2 */}
      {(phase === 'tower' || phase === 'reveal') && (
        <div className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-500",
          phase === 'reveal' && "scale-110"
        )}>
          {/* Tower icon */}
          <div className="relative">
            <div className={cn(
              "w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center",
              "shadow-glow animate-glow-pulse"
            )}>
              <Radio className="w-12 h-12 text-primary-foreground" />
            </div>
            
            {/* Radio waves */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="absolute w-32 h-32 border-2 border-primary/30 rounded-full animate-ping" style={{ animationDuration: '1.5s' }} />
              <div className="absolute w-40 h-40 border border-primary/20 rounded-full animate-ping" style={{ animationDuration: '1.5s', animationDelay: '0.3s' }} />
              <div className="absolute w-48 h-48 border border-primary/10 rounded-full animate-ping" style={{ animationDuration: '1.5s', animationDelay: '0.6s' }} />
            </div>
          </div>
        </div>
      )}

      {/* Reveal text - Phase 3 */}
      {phase === 'reveal' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-24 text-center animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent mb-2">
            Your VATSIM Throwback
          </h1>
          <p className="text-lg text-muted-foreground">CID: {cid}</p>
        </div>
      )}
    </div>
  );
}
