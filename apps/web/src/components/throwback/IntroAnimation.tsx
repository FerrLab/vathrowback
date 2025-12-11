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
  isMerging,
  isFading
}: { 
  config: PlaneConfig;
  animate: boolean;
  isMerging: boolean;
  isFading: boolean;
}) {
  const { delay, startX, startY, endX, endY, size, rotation, duration, contrailLength } = config;
  
  // Center position for merging
  const centerX = 50;
  const centerY = 50;
  
  // Determine current target position
  let targetX = startX;
  let targetY = startY;
  
  if (animate && !isMerging) {
    targetX = endX;
    targetY = endY;
  } else if (isMerging) {
    targetX = centerX;
    targetY = centerY;
  }
  
  // Contrail always points down (south) since planes fly north
  const contrailAngle = 90; // Points down
  
  return (
    <div 
      className={cn(
        "absolute pointer-events-none transition-opacity duration-300",
        isFading && "opacity-0"
      )}
      style={{
        left: `${targetX}%`,
        top: `${targetY}%`,
        transition: isMerging 
          ? `left 1000ms cubic-bezier(0.4, 0, 0.2, 1), top 1000ms cubic-bezier(0.4, 0, 0.2, 1), opacity 300ms ease-out`
          : `left ${duration}ms cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}ms, top ${duration}ms cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}ms`,
      }}
    >
      {/* Contrail - centered behind plane, points down since planes fly up */}
      <div 
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: `${contrailLength}px`,
          height: '3px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 30%, rgba(255,255,255,0.3) 70%, transparent 100%)',
          transform: `translateX(-50%) rotate(${contrailAngle}deg)`,
          transformOrigin: '50% 50%',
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
          marginLeft: '-3px',
          width: `${contrailLength * 0.7}px`,
          height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 40%, transparent 100%)',
          transform: `translateX(-50%) rotate(${contrailAngle}deg)`,
          transformOrigin: '50% 50%',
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
          marginLeft: '3px',
          width: `${contrailLength * 0.7}px`,
          height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 40%, transparent 100%)',
          transform: `translateX(-50%) rotate(${contrailAngle}deg)`,
          transformOrigin: '50% 50%',
          filter: 'blur(2px)',
          opacity: animate ? 0.7 : 0,
          transition: `opacity 300ms ease-out ${delay + 250}ms`,
        }}
      />
      {/* Plane - always facing north */}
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

// Generate quasi-random plane configurations - all flying north from bottom
function generatePlanes(): PlaneConfig[] {
  const planes: PlaneConfig[] = [];
  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  
  for (let i = 0; i < 12; i++) {
    // All planes start from bottom, spread widely across the width
    const startX = rand(5, 95);
    const startY = rand(105, 130); // Below screen
    
    // Fly to widely distributed random positions on screen
    const endX = rand(5, 95);
    const endY = rand(15, 85);
    
    planes.push({
      id: i,
      delay: rand(0, 800),
      startX,
      startY,
      endX,
      endY,
      size: rand(24, 40),
      rotation: -45, // Facing north (up)
      duration: rand(1800, 3200),
      contrailLength: rand(80, 140),
    });
  }
  
  return planes;
}

export function IntroAnimation({ cid, onComplete }: IntroAnimationProps) {
  const [phase, setPhase] = useState<'init' | 'planes' | 'merge' | 'tower' | 'reveal'>('init');
  const [animatePlanes, setAnimatePlanes] = useState(false);
  const [mergePlanes, setMergePlanes] = useState(false);
  const [hidePlanes, setHidePlanes] = useState(false);
  const [canProceed, setCanProceed] = useState(false);
  
  // Generate planes once on mount
  const planes = useMemo(() => generatePlanes(), []);

  useEffect(() => {
    soundManager.playEpicIntro();
  }, []);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase('planes'), 100),
      setTimeout(() => setAnimatePlanes(true), 150), // Planes fly to random positions
      setTimeout(() => setMergePlanes(true), 2500), // Planes start merging to center
      setTimeout(() => setPhase('merge'), 2600),
      setTimeout(() => setHidePlanes(true), 3800), // Hide planes before tower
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

  const showPlanes = !hidePlanes && (phase === 'planes' || phase === 'merge');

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
          isMerging={mergePlanes}
          isFading={hidePlanes}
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
