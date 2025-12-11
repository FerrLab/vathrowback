import { useEffect, useState, useMemo } from 'react';
import { Plane, Radio, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { soundManager } from '@/lib/sounds';
import { Button } from '@/components/ui/button';

interface IntroAnimationProps {
  cid: string;
  onComplete: () => void;
}

interface PlaneConfig {
  id: number;
  delay: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  size: number;
  rotation: number;
  duration: number;
  contrailLength: number;
}

// Individual plane with contrail
function FlyingPlane({ 
  config,
  animate,
  isFading
}: { 
  config: PlaneConfig;
  animate: boolean;
  isFading: boolean;
}) {
  const { delay, startX, startY, endX, endY, size, rotation, duration, contrailLength } = config;
  
  // Calculate contrail angle (opposite of flight direction)
  const dx = endX - startX;
  const dy = endY - startY;
  const contrailAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 180;
  
  return (
    <div 
      className={cn(
        "absolute pointer-events-none",
        isFading && "opacity-0 transition-opacity duration-500"
      )}
      style={{
        left: `${animate ? endX : startX}%`,
        top: `${animate ? endY : startY}%`,
        transition: `left ${duration}ms cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}ms, top ${duration}ms cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}ms`,
      }}
    >
      {/* Contrail */}
      <div 
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: `${contrailLength}px`,
          height: '3px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 30%, rgba(255,255,255,0.3) 70%, transparent 100%)',
          transform: `rotate(${contrailAngle}deg)`,
          transformOrigin: '0 50%',
          filter: 'blur(1px)',
          opacity: animate ? 1 : 0,
          transition: `opacity 300ms ease-out ${delay + 200}ms`,
        }}
      />
      {/* Secondary contrails for depth */}
      <div 
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          marginTop: '-4px',
          width: `${contrailLength * 0.7}px`,
          height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 40%, transparent 100%)',
          transform: `rotate(${contrailAngle}deg)`,
          transformOrigin: '0 50%',
          filter: 'blur(2px)',
          opacity: animate ? 0.7 : 0,
          transition: `opacity 300ms ease-out ${delay + 250}ms`,
        }}
      />
      <div 
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          marginTop: '4px',
          width: `${contrailLength * 0.7}px`,
          height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 40%, transparent 100%)',
          transform: `rotate(${contrailAngle}deg)`,
          transformOrigin: '0 50%',
          filter: 'blur(2px)',
          opacity: animate ? 0.7 : 0,
          transition: `opacity 300ms ease-out ${delay + 250}ms`,
        }}
      />
      {/* Plane */}
      <Plane 
        className="text-primary relative"
        style={{ 
          width: size, 
          height: size,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          filter: 'drop-shadow(0 0 8px hsl(195 100% 50% / 0.5))'
        }} 
      />
    </div>
  );
}

// Generate quasi-random plane configurations
function generatePlanes(): PlaneConfig[] {
  const planes: PlaneConfig[] = [];
  
  // Define entry zones: left, right, top, bottom
  const entries = [
    { minX: -20, maxX: -10, minY: 10, maxY: 90, targetMinX: 20, targetMaxX: 40, targetMinY: 20, targetMaxY: 80 },  // Left entry
    { minX: 110, maxX: 120, minY: 10, maxY: 90, targetMinX: 60, targetMaxX: 80, targetMinY: 20, targetMaxY: 80 }, // Right entry
    { minX: 10, maxX: 90, minY: -20, maxY: -10, targetMinX: 20, targetMaxX: 80, targetMinY: 20, targetMaxY: 40 }, // Top entry
    { minX: 10, maxX: 90, minY: 110, maxY: 120, targetMinX: 20, targetMaxX: 80, targetMinY: 60, targetMaxY: 80 }, // Bottom entry
  ];
  
  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  
  for (let i = 0; i < 10; i++) {
    const entry = entries[i % 4];
    const startX = rand(entry.minX, entry.maxX);
    const startY = rand(entry.minY, entry.maxY);
    const endX = rand(entry.targetMinX, entry.targetMaxX);
    const endY = rand(entry.targetMinY, entry.targetMaxY);
    
    // Calculate actual rotation based on flight direction
    const dx = endX - startX;
    const dy = endY - startY;
    const rotation = Math.atan2(dy, dx) * (180 / Math.PI) - 45; // -45 because plane icon points top-right
    
    planes.push({
      id: i,
      delay: rand(0, 600),
      startX,
      startY,
      endX,
      endY,
      size: rand(28, 48),
      rotation,
      duration: rand(2500, 4000), // 2.5-4 seconds
      contrailLength: rand(100, 180),
    });
  }
  
  return planes;
}

export function IntroAnimation({ cid, onComplete }: IntroAnimationProps) {
  const [phase, setPhase] = useState<'init' | 'planes' | 'converge' | 'tower' | 'reveal'>('init');
  const [animatePlanes, setAnimatePlanes] = useState(false);
  const [canProceed, setCanProceed] = useState(false);
  
  // Generate planes once on mount
  const planes = useMemo(() => generatePlanes(), []);

  useEffect(() => {
    soundManager.playEpicIntro();
  }, []);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase('planes'), 100),
      setTimeout(() => setAnimatePlanes(true), 150), // Trigger animation shortly after planes appear
      setTimeout(() => setPhase('converge'), 3500),
      setTimeout(() => setPhase('tower'), 4200),
      setTimeout(() => setPhase('reveal'), 5700),
      setTimeout(() => setCanProceed(true), 6700),
    ];

    return () => timers.forEach(clearTimeout);
  }, []);

  const handleStart = () => {
    soundManager.playClick();
    onComplete();
  };

  const showPlanes = phase === 'planes' || phase === 'converge';
  const isFading = phase === 'converge';

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-hidden">
      {/* Background radar effect */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.08)_0%,_transparent_60%)]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-primary/5 rounded-full animate-ping" style={{ animationDuration: '4s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-primary/10 rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-primary/15 rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '1s' }} />
      </div>

      {/* Flying planes with contrails */}
      {showPlanes && planes.map((plane) => (
        <FlyingPlane 
          key={plane.id} 
          config={plane}
          animate={animatePlanes}
          isFading={isFading}
        />
      ))}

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
