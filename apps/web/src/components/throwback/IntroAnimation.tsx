import { useEffect, useState } from 'react';
import { Plane, Radio, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { soundManager } from '@/lib/sounds';
import { Button } from '@/components/ui/button';

interface IntroAnimationProps {
  cid: string;
  onComplete: () => void;
}

export function IntroAnimation({ cid, onComplete }: IntroAnimationProps) {
  const [phase, setPhase] = useState<'init' | 'planes' | 'converge' | 'tower' | 'reveal'>('init');
  const [canProceed, setCanProceed] = useState(false);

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
      setTimeout(() => setCanProceed(true), 6500),
    ];

    return () => timers.forEach(clearTimeout);
  }, []);

  const handleStart = () => {
    soundManager.playClick();
    onComplete();
  };

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-hidden">
      {/* Centered container */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Background radar effect */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.08)_0%,_transparent_60%)]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-primary/5 rounded-full animate-ping" style={{ animationDuration: '4s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-primary/10 rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-primary/15 rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '1s' }} />
        </div>

        {/* Flying planes - only show during planes and converge phases */}
        {(phase === 'planes' || phase === 'converge') && (
          <>
            {/* Plane 1 - Top left */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "top-[10%] left-[5%] duration-[2000ms]",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-[1500ms]"
              )}
            >
              <Plane className="w-16 h-16 text-primary transform -rotate-45 animate-float" />
            </div>

            {/* Plane 2 - Top right */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "top-[15%] right-[10%] duration-[2000ms]",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-[1500ms]"
              )}
            >
              <Plane className="w-14 h-14 text-accent transform rotate-[135deg] animate-float" style={{ animationDelay: '0.5s' }} />
            </div>

            {/* Plane 3 - Bottom right */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "bottom-[20%] right-[15%] duration-[2000ms]",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-[1500ms]"
              )}
            >
              <Plane className="w-12 h-12 text-primary/80 transform rotate-[225deg] animate-float" style={{ animationDelay: '1s' }} />
            </div>

            {/* Plane 4 - Bottom left */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "bottom-[25%] left-[20%] duration-[2000ms]",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-[1500ms]"
              )}
            >
              <Plane className="w-10 h-10 text-accent/80 transform -rotate-45 animate-float" style={{ animationDelay: '1.5s' }} />
            </div>

            {/* Plane 5 - Middle left */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "top-[40%] left-[8%] duration-[2000ms]",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-[1500ms]"
              )}
            >
              <Plane className="w-8 h-8 text-primary/60 transform -rotate-12 animate-float" style={{ animationDelay: '0.3s' }} />
            </div>

            {/* Plane 6 - Middle right */}
            <div 
              className={cn(
                "absolute transition-all ease-out",
                phase === 'planes' && "top-[50%] right-[5%] duration-[2000ms]",
                phase === 'converge' && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0 duration-[1500ms]"
              )}
            >
              <Plane className="w-9 h-9 text-accent/60 transform rotate-[168deg] animate-float" style={{ animationDelay: '0.8s' }} />
            </div>
          </>
        )}

        {/* Main centered content */}
        <div className="flex flex-col items-center justify-center z-10">
          {/* Tower - shows during tower and reveal phases */}
          {(phase === 'tower' || phase === 'reveal') && (
            <div className={cn(
              "relative mb-8 transition-all duration-700",
              phase === 'tower' && "animate-scale-in"
            )}>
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
          )}

          {/* Text and button - reveal phase */}
          {phase === 'reveal' && (
            <div className="text-center animate-fade-in">
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent mb-4">
                Your VATSIM Throwback
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground mb-2">2024 Year in Review</p>
              <p className="text-lg text-primary font-mono mb-8">CID: {cid}</p>
              
              {canProceed && (
                <Button 
                  onClick={handleStart}
                  size="lg"
                  className="gap-2 text-lg px-8 py-6 animate-fade-in"
                >
                  View Your Stats
                  <ArrowRight className="w-5 h-5" />
                </Button>
              )}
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
    </div>
  );
}
