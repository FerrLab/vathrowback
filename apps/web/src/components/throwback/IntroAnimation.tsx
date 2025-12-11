import { useEffect, useState, useCallback } from 'react';
import { Plane, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';
import { soundManager } from '@/lib/sounds';

interface IntroAnimationProps {
  cid: string;
  onComplete: () => void;
}

export function IntroAnimation({ cid, onComplete }: IntroAnimationProps) {
  const [phase, setPhase] = useState<'init' | 'planes' | 'converge' | 'tower' | 'reveal' | 'done'>('init');

  // Play epic intro sound
  useEffect(() => {
    soundManager.playEpicIntro();
  }, []);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase('planes'), 500),
      setTimeout(() => setPhase('converge'), 2500),
      setTimeout(() => setPhase('tower'), 4000),
      setTimeout(() => setPhase('reveal'), 5500),
      setTimeout(() => {
        setPhase('done');
        onComplete();
      }, 8000),
    ];

    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-hidden">
      {/* Centered container */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Background radar effect */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.08)_0%,_transparent_60%)]" />
          {phase !== 'done' && (
            <>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-primary/5 rounded-full animate-ping" style={{ animationDuration: '4s' }} />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-primary/10 rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-primary/15 rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '1s' }} />
            </>
          )}
        </div>

        {/* Flying planes */}
        {(phase === 'planes' || phase === 'converge' || phase === 'tower') && (
          <>
            {/* Plane 1 - Top left */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "top-[10%] left-[5%] duration-[2000ms]",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 duration-[1500ms]",
                phase === 'tower' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-500"
              )}
            >
              <Plane className="w-16 h-16 text-primary transform -rotate-45 animate-float" />
            </div>

            {/* Plane 2 - Top right */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "top-[15%] right-[10%] duration-[2000ms] delay-200",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 duration-[1500ms]",
                phase === 'tower' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-500"
              )}
            >
              <Plane className="w-14 h-14 text-accent transform rotate-[135deg] animate-float" style={{ animationDelay: '0.5s' }} />
            </div>

            {/* Plane 3 - Bottom right */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "bottom-[20%] right-[15%] duration-[2000ms] delay-300",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 duration-[1500ms]",
                phase === 'tower' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-500"
              )}
            >
              <Plane className="w-12 h-12 text-primary/80 transform rotate-[225deg] animate-float" style={{ animationDelay: '1s' }} />
            </div>

            {/* Plane 4 - Bottom left */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "bottom-[25%] left-[20%] duration-[2000ms] delay-400",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 duration-[1500ms]",
                phase === 'tower' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-500"
              )}
            >
              <Plane className="w-10 h-10 text-accent/80 transform -rotate-45 animate-float" style={{ animationDelay: '1.5s' }} />
            </div>

            {/* Plane 5 - Middle left */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "top-[40%] left-[8%] duration-[2000ms] delay-500",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 duration-[1500ms]",
                phase === 'tower' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-500"
              )}
            >
              <Plane className="w-8 h-8 text-primary/60 transform -rotate-12 animate-float" style={{ animationDelay: '0.3s' }} />
            </div>

            {/* Plane 6 - Middle right */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "top-[50%] right-[5%] duration-[2000ms] delay-600",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 duration-[1500ms]",
                phase === 'tower' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-500"
              )}
            >
              <Plane className="w-9 h-9 text-accent/60 transform rotate-[168deg] animate-float" style={{ animationDelay: '0.8s' }} />
            </div>
          </>
        )}

        {/* Tower emitting signals - Phase 2 */}
        {(phase === 'tower' || phase === 'reveal') && (
          <div className={cn(
            "flex flex-col items-center justify-center transition-all duration-700",
            phase === 'tower' && "animate-scale-in",
            phase === 'reveal' && "scale-90 -translate-y-8"
          )}>
            {/* Tower icon */}
            <div className="relative mb-8">
              <div className={cn(
                "w-32 h-32 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center",
                "shadow-glow animate-glow-pulse"
              )}>
                <Radio className="w-16 h-16 text-primary-foreground" />
              </div>
              
              {/* Radio waves */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="absolute w-40 h-40 border-2 border-primary/40 rounded-full animate-ping" style={{ animationDuration: '1.5s' }} />
                <div className="absolute w-52 h-52 border-2 border-primary/25 rounded-full animate-ping" style={{ animationDuration: '1.5s', animationDelay: '0.3s' }} />
                <div className="absolute w-64 h-64 border border-primary/15 rounded-full animate-ping" style={{ animationDuration: '1.5s', animationDelay: '0.6s' }} />
                <div className="absolute w-80 h-80 border border-primary/10 rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '0.9s' }} />
              </div>
            </div>
          </div>
        )}

        {/* Reveal text - Phase 3 */}
        {phase === 'reveal' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {/* Tower moves up */}
            <div className="relative mb-6">
              <div className={cn(
                "w-28 h-28 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center",
                "shadow-glow animate-glow-pulse"
              )}>
                <Radio className="w-14 h-14 text-primary-foreground" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="absolute w-36 h-36 border-2 border-primary/30 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                <div className="absolute w-48 h-48 border border-primary/20 rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '0.5s' }} />
              </div>
            </div>
            
            <div className="text-center animate-fade-in">
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent mb-4">
                Your VATSIM Throwback
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground mb-2">2024 Year in Review</p>
              <p className="text-lg text-primary font-mono">CID: {cid}</p>
            </div>
          </div>
        )}

        {/* Initial state - loading dots */}
        {phase === 'init' && (
          <div className="flex items-center justify-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>
  );
}
