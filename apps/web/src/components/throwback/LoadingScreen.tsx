import { Loader2, Plane, Clock, Users, Volume2, VolumeX } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { soundManager } from '@/lib/sounds';

const MINUTES_PER_THROWBACK = 8;

interface QueueStatus {
  position: number;
  total: number;
  estimatedTime?: number;
}

interface LoadingScreenProps {
  status: 'creating' | 'building' | 'queued';
  queueStatus?: QueueStatus | null;
}

export function LoadingScreen({ status, queueStatus }: LoadingScreenProps) {
  const [musicPlaying, setMusicPlaying] = useState(false);

  useEffect(() => {
    // Auto-start lo-fi music
    soundManager.startLofiMusic();
    setMusicPlaying(true);

    return () => {
      soundManager.stopLofiMusic();
    };
  }, []);

  const toggleMusic = () => {
    if (musicPlaying) {
      soundManager.stopLofiMusic();
    } else {
      soundManager.startLofiMusic();
    }
    setMusicPlaying(!musicPlaying);
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'creating':
        return 'Creating your throwback...';
      case 'building':
        return 'Building your stats...';
      case 'queued':
        return 'In queue, please wait...';
      default:
        return 'Loading...';
    }
  };

  // Calculate estimated wait: position * 4 minutes
  const estimatedMinutes = queueStatus ? queueStatus.position * MINUTES_PER_THROWBACK : undefined;

  const progress = queueStatus 
    ? Math.max(5, ((queueStatus.total - queueStatus.position) / queueStatus.total) * 100)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(var(--primary)/0.15)_0%,_transparent_50%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_hsl(var(--accent)/0.1)_0%,_transparent_50%)] pointer-events-none" />
      
      {/* Animated planes */}
      <div className="absolute top-1/4 left-0 animate-[slide-in-right_3s_ease-in-out_infinite]">
        <Plane className="w-8 h-8 text-primary/30 transform rotate-0" />
      </div>
      <div className="absolute bottom-1/3 right-0 animate-[slide-in-right_4s_ease-in-out_infinite_reverse]">
        <Plane className="w-6 h-6 text-accent/30 transform rotate-180" />
      </div>

      <div className="relative z-10 w-full max-w-md space-y-8 text-center">
        {/* Loading animation */}
        <div className="space-y-6 animate-fade-in">
          <div className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-border/50">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              {getStatusMessage()}
            </h2>
            <p className="text-muted-foreground">
              We're gathering your VATSIM flight and ATC data
            </p>
          </div>
        </div>

        {/* Queue status */}
        {queueStatus && (
          <div className="space-y-4 animate-fade-in bg-card/30 rounded-lg p-6 border border-border/50">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Users className="w-5 h-5" />
              <span>Position in queue: <strong className="text-foreground">{queueStatus.position}</strong> of {queueStatus.total}</span>
            </div>
            
            {progress !== undefined && (
              <Progress value={progress} className="h-2" />
            )}

            {estimatedMinutes !== undefined && (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Estimated wait: ~{estimatedMinutes} minutes</span>
              </div>
            )}
          </div>
        )}

        {/* Music toggle */}
        <div className="flex items-center justify-center gap-3 animate-fade-in" style={{ animationDelay: '300ms' }}>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleMusic}
            className="gap-2"
          >
            {musicPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {musicPlaying ? 'Music On' : 'Music Off'}
          </Button>
        </div>

        {/* Tips */}
        <div className="text-sm text-muted-foreground animate-fade-in space-y-2" style={{ animationDelay: '500ms' }}>
          <p>💡 Due to high traffic and extensive data processing, each throwback takes about 8 minutes to generate</p>
          <p>🔄 You can close this page and come back later — just enter your CID again to check your status</p>
        </div>
      </div>
    </div>
  );
}
