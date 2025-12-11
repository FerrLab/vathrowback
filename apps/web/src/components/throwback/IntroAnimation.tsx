import { useEffect, useState } from 'react';
import { Plane, Radio, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { soundManager } from '@/lib/sounds';
import { Button } from '@/components/ui/button';

interface IntroAnimationProps {
  cid: string;
  onComplete: () => void;
}

// Individual plane with flight path animation
function FlyingPlane({ 
  delay, 
  startX, 
  startY, 
  endX, 
  endY, 
  size, 
  rotation, 
  duration,
  phase
}: { 
  delay: number;
  startX: string;
  startY: string;
  endX: string;
  endY: string;
  size: number;
  rotation: number;
  duration: number;
  phase: string;
}) {
  const isFlying = phase === 'planes' || phase === 'converge';
  const isFading = phase === 'converge';
  
  return (
    <div 
      className={cn(
        "absolute transition-all ease-linear",
        isFading && "opacity-0 scale-75"
      )}
      style={{
        left: isFlying ? endX : startX,
        top: isFlying ? endY : startY,
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
      }}
    >
      <Plane 
        className="text-primary drop-shadow-lg"
        style={{ 
          width: size, 
          height: size,
          transform: `rotate(${rotation}deg)`,
          filter: 'drop-shadow(0 0 10px hsl(var(--primary) / 0.5))'
        }} 
      />
    </div>
  );
}

export function IntroAnimation({ cid, onComplete }: IntroAnimationProps) {
  const [phase, setPhase] = useState<'init' | 'planes' | 'converge' | 'tower' | 'reveal'>('init');
  const [canProceed, setCanProceed] = useState(false);

  useEffect(() => {
    soundManager.playEpicIntro();
  }, []);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase('planes'), 300),
      setTimeout(() => setPhase('converge'), 3000),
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

  // Define flight paths - planes fly from edges towards visible area
  const planes = [
    { delay: 0, startX: '-10%', startY: '20%', endX: '15%', endY: '25%', size: 48, rotation: 25, duration: 2500 },
    { delay: 200, startX: '110%', startY: '15%', endX: '80%', endY: '20%', size: 40, rotation: 205, duration: 2300 },
    { delay: 400, startX: '-10%', startY: '70%', endX: '20%', endY: '65%', size: 36, rotation: -15, duration: 2400 },
    { delay: 100, startX: '110%', startY: '75%', endX: '75%', endY: '70%', size: 44, rotation: 195, duration: 2600 },
    { delay: 300, startX: '30%', startY: '-10%', endX: '35%', endY: '15%', size: 32, rotation: 115, duration: 2200 },
    { delay: 500, startX: '70%', startY: '110%', endX: '65%', endY: '80%', size: 38, rotation: -65, duration: 2500 },
  ];

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-hidden">
      {/* Background radar effect */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.08)_0%,_transparent_60%)]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-primary/5 rounded-full animate-ping" style={{ animationDuration: '4s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-primary/10 rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-primary/15 rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '1s' }} />
      </div>

      {/* Flying planes */}
      {(phase === 'planes' || phase === 'converge') && (
        <>
          {planes.map((plane, i) => (
            <FlyingPlane key={i} {...plane} phase={phase} />
          ))}
        </>
      )}

      {/* Centered content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center justify-center z-10">
          {/* Tower */}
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

          {/* Text and button */}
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

          {/* Loading dots */}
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
