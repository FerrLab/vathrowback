import { Plane, Clock, Users, Volume2, VolumeX } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { soundManager } from "@/lib/sounds";
import { useTranslation } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import deloreanSvg from "@/assets/delorean.svg";

function DeloreanLoader() {
  return (
    <div className="flex flex-col items-center">
      <div className="w-48 h-24">
        <img
          src={deloreanSvg}
          alt="Delorean"
          className="w-full h-full object-contain animate-[swing_3s_ease-in-out_infinite]"
        />
      </div>
      {/* Road with lane marks */}
      <div className="w-64 h-4 relative overflow-hidden mt-1">
        <div className="absolute inset-0 flex items-center animate-[lane-scroll_0.8s_linear_infinite]">
          <div className="flex items-center">
            <div className="w-8 h-0.5 bg-muted-foreground/60 rounded" />
            <div className="w-4" />
            <div className="w-12 h-0.5 bg-muted-foreground/60 rounded" />
            <div className="w-8" />
            <div className="w-6 h-0.5 bg-muted-foreground/60 rounded" />
            <div className="w-3" />
            <div className="w-10 h-0.5 bg-muted-foreground/60 rounded" />
            <div className="w-6" />
            <div className="w-8 h-0.5 bg-muted-foreground/60 rounded" />
            <div className="w-5" />
            <div className="w-14 h-0.5 bg-muted-foreground/60 rounded" />
            <div className="w-4" />
            <div className="w-6 h-0.5 bg-muted-foreground/60 rounded" />
            <div className="w-7" />
            <div className="w-10 h-0.5 bg-muted-foreground/60 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ElfLoader() {
  return (
    <div className="relative flex flex-col items-center">
      <div className="text-6xl animate-[bounce_1.2s_ease-in-out_infinite]">🧝</div>
      <div className="flex gap-1 mt-2">
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: "200ms" }} />
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: "400ms" }} />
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
  status: "creating" | "building" | "queued";
  queueStatus?: QueueStatus | null;
}

export function LoadingScreen({ status, queueStatus }: LoadingScreenProps) {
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

  const getStatusMessage = () => {
    switch (status) {
      case "creating":
        return t.loading.title;
      case "building":
        return t.loading.preparing;
      case "queued":
        return t.loading.preparing;
      default:
        return t.cidInput.loading;
    }
  };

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
            {status === "building" ? <DeloreanLoader /> : <ElfLoader />}
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              {status === "building" ? t.loading.speedingUp : getStatusMessage()}
            </h2>
            <p className="text-muted-foreground">
              {status === "building" ? t.loading.goingBack : t.loading.elvesMessage}
            </p>
          </div>
        </div>

        {/* Queue status */}
        {queueStatus && (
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
