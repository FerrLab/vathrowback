import { Plane, Clock, Users, Volume2, VolumeX } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { soundManager } from "@/lib/sounds";
import { useTranslation } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

function AirportLoader() {
  return (
    <div className="relative flex flex-col items-center">
      {/* Airport terminal building */}
      <div className="relative">
        <div className="text-6xl mb-2">🏢</div>
        {/* Control tower */}
        <div className="absolute -top-2 -right-4 text-3xl animate-pulse">🗼</div>
      </div>
      {/* Parked planes */}
      <div className="flex gap-4 mt-2">
        <div className="text-2xl animate-[bounce_2s_ease-in-out_infinite]" style={{ animationDelay: "0ms" }}>✈️</div>
        <div className="text-2xl animate-[bounce_2s_ease-in-out_infinite]" style={{ animationDelay: "300ms" }}>✈️</div>
        <div className="text-2xl animate-[bounce_2s_ease-in-out_infinite]" style={{ animationDelay: "600ms" }}>✈️</div>
      </div>
      {/* Boarding dots */}
      <div className="flex gap-1 mt-4">
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: "200ms" }} />
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: "400ms" }} />
      </div>
    </div>
  );
}

function FlyingPlaneLoader() {
  return (
    <div className="relative w-64 h-32 flex items-center justify-center -rotate-45">
      {/* Glowing trail effect */}
      <div className="absolute right-12 top-1/2 -translate-y-1/2 flex items-center">
        {/* Main glow trail */}
        <div className="absolute w-32 h-8 bg-gradient-to-l from-primary/60 via-primary/30 to-transparent blur-md animate-pulse" />
        <div className="absolute w-24 h-6 bg-gradient-to-l from-accent/50 via-accent/20 to-transparent blur-lg animate-[glow-pulse_1.5s_ease-in-out_infinite]" style={{ animationDelay: '0.2s' }} />
        <div className="absolute w-40 h-4 bg-gradient-to-l from-primary/40 via-transparent to-transparent blur-xl animate-[glow-pulse_2s_ease-in-out_infinite]" style={{ animationDelay: '0.5s' }} />
        
        {/* Spark particles */}
        <div className="absolute w-2 h-2 rounded-full bg-primary/80 blur-sm animate-[sparkle_0.8s_ease-in-out_infinite]" style={{ left: '-20px' }} />
        <div className="absolute w-1.5 h-1.5 rounded-full bg-accent/80 blur-sm animate-[sparkle_1s_ease-in-out_infinite]" style={{ left: '-35px', top: '-8px', animationDelay: '0.3s' }} />
        <div className="absolute w-1 h-1 rounded-full bg-primary/60 blur-sm animate-[sparkle_0.7s_ease-in-out_infinite]" style={{ left: '-50px', top: '6px', animationDelay: '0.6s' }} />
      </div>
      
      {/* Flying airplane */}
      <div className="relative z-10 text-6xl animate-[swing_3s_ease-in-out_infinite]">
        ✈️
      </div>
    </div>
  );
}

const MINUTES_PER_THROWBACK = 8;

interface QueueStatus {
  position: number;
  total: number;
  estimatedTime?: number;
}

interface LoadingScreenProps {
  status: "created" | "queued" | "fetching" | "building";
  batchProgress?: number;
  queueStatus?: QueueStatus | null;
}

export function LoadingScreen({ status, batchProgress, queueStatus }: LoadingScreenProps) {
  const [musicPlaying, setMusicPlaying] = useState(false);
  const { t } = useTranslation();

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

  const isFlying = status === "fetching" || status === "building";
  
  // Determine title and message based on status
  const getStatusText = () => {
    if (status === "fetching") {
      return { title: t.loading.fetchingTitle, message: t.loading.fetchingMessage };
    }
    if (status === "building") {
      return { title: t.loading.buildingTitle, message: t.loading.buildingMessage };
    }
    return { title: t.loading.boardingTitle, message: t.loading.boardingMessage };
  };
  
  const { title, message } = getStatusText();

  // Calculate estimated wait: position * 8 minutes
  const estimatedMinutes = queueStatus ? queueStatus.position * MINUTES_PER_THROWBACK : undefined;

  const progress = queueStatus
    ? Math.max(5, ((queueStatus.total - queueStatus.position) / queueStatus.total) * 100)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Language switcher */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageSwitcher />
      </div>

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
          <div className="mx-auto flex items-center justify-center">
            {isFlying ? <FlyingPlaneLoader /> : <AirportLoader />}
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              {title}
            </h2>
            <p className="text-muted-foreground">
              {message}
            </p>
          </div>
          
          {/* Batch progress bar */}
          {isFlying && batchProgress !== undefined && (
            <div className="space-y-2 mt-4">
              <Progress value={batchProgress} className="h-3" />
              <p className="text-sm text-muted-foreground">{batchProgress}%</p>
            </div>
          )}
        </div>

        {/* Queue status - only show when no batch progress */}
        {queueStatus && (!batchProgress || batchProgress === 0) && (
          <div className="space-y-4 animate-fade-in bg-card/30 rounded-lg p-6 border border-border/50">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Users className="w-5 h-5" />
              <span>
                {t.loading.position}: <strong className="text-foreground">{queueStatus.position}</strong> of{" "}
                {queueStatus.total}
              </span>
            </div>

            {progress !== undefined && <Progress value={progress} className="h-2" />}

            {estimatedMinutes !== undefined && (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>
                  {t.loading.estimated}: ~{estimatedMinutes} {t.loading.minutes}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Music toggle */}
        <div className="flex items-center justify-center gap-3 animate-fade-in" style={{ animationDelay: "300ms" }}>
          <Button variant="outline" size="sm" onClick={toggleMusic} className="gap-2">
            {musicPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {musicPlaying ? t.loading.musicOn : t.loading.musicOff}
          </Button>
        </div>

        {/* Tips */}
        <div className="text-sm text-muted-foreground animate-fade-in space-y-2" style={{ animationDelay: "500ms" }}>
          <p>💡 {t.loading.waitTime}</p>
          <p>🔄 {t.loading.closeReminder}</p>
        </div>
      </div>
    </div>
  );
}