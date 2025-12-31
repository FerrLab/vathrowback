import { useState, useEffect } from 'react';
import { Plane, Loader2, Users, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/lib/i18n';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

interface CIDInputProps {
  onSubmit: (cid: string) => void;
  isLoading: boolean;
  error: string | null;
}

export function CIDInput({ onSubmit, isLoading, error }: CIDInputProps) {
  const [cid, setCid] = useState('');
  const [queueCount, setQueueCount] = useState<number | null>(null);
  const { t } = useTranslation();

  // Fetch queue status on mount and periodically
  useEffect(() => {
    const fetchQueueCount = async () => {
      try {
        const response = await fetch('https://vathrowback.ferrlab.com/api/throwback/queue');
        if (response.ok) {
          const data = await response.json();
          setQueueCount(Array.isArray(data) ? data.length : 0);
        }
      } catch (e) {
        console.log('Could not fetch queue');
      }
    };

    fetchQueueCount();
    const interval = setInterval(fetchQueueCount, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cid.trim() && cid.length <= 7) {
      onSubmit(cid.trim());
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Language switcher */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageSwitcher />
      </div>

      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(var(--primary)/0.15)_0%,_transparent_50%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_hsl(var(--accent)/0.1)_0%,_transparent_50%)] pointer-events-none" />
      
      {/* Floating plane animation */}
      <div className="absolute top-20 left-1/4 animate-float opacity-20">
        <Plane className="w-16 h-16 text-primary transform -rotate-12" />
      </div>
      <div className="absolute bottom-32 right-1/4 animate-float opacity-20" style={{ animationDelay: '2s' }}>
        <Plane className="w-12 h-12 text-accent transform rotate-12" />
      </div>

      <div className="relative z-10 w-full max-w-md space-y-8 text-center">
        {/* Closing Announcement */}
        <div className="animate-fade-in bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 border border-primary/30 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-center gap-2 text-primary">
            <Heart className="w-5 h-5 fill-current" />
            <span className="font-semibold">Thank You!</span>
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <p className="text-sm text-foreground">
            This site will close <strong>tomorrow</strong> after serving over <strong>5,200 pilots</strong>!
          </p>
          <p className="text-xs text-muted-foreground">
            Thank you for flying with us this year. See you in the skies! ✈️
          </p>
        </div>

        {/* Logo / Header */}
        <div className="space-y-4 animate-fade-in">
          <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow">
            <Plane className="w-10 h-10 text-primary-foreground transform -rotate-45" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold">
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              {t.cidInput.title}
            </span>
            <br />
            <span className="text-foreground">{t.cidInput.subtitle}</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            {t.cidInput.tagline}
          </p>
        </div>

        {/* Queue Status */}
        {queueCount !== null && queueCount > 0 && (
          <div className="animate-fade-in flex items-center justify-center gap-2 text-sm text-muted-foreground bg-card/30 rounded-lg py-2 px-4 border border-border/50">
            <Users className="w-4 h-4 text-primary" />
            <span><strong className="text-foreground">{queueCount}</strong> {t.cidInput.queueStatus}</span>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <div className="space-y-2">
            <Input
              type="text"
              placeholder={t.cidInput.placeholder}
              value={cid}
              onChange={(e) => setCid(e.target.value.replace(/\D/g, '').slice(0, 7))}
              className="h-14 text-center text-xl font-mono bg-card/50 border-border/50 focus:border-primary focus:ring-primary/20"
              disabled={isLoading}
            />
            <p className="text-sm text-muted-foreground">
              {t.cidInput.cidHint}
            </p>
          </div>

          {error && (
            <p className="text-destructive text-sm animate-fade-in">{error}</p>
          )}

          <Button 
            type="submit" 
            disabled={!cid.trim() || isLoading}
            className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground shadow-glow transition-all duration-300 hover:shadow-[0_0_40px_hsl(var(--primary)/0.5)]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {t.cidInput.loading}
              </>
            ) : (
              t.cidInput.submit
            )}
          </Button>
        </form>

        {/* Footer */}
        <p className="text-xs text-muted-foreground animate-fade-in" style={{ animationDelay: '400ms' }}>
          {t.cidInput.footer} <a href="https://statsim.net/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">StatSim</a> and processed by <a href="https://ferrlab.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Ferrlab</a>
        </p>
      </div>
    </div>
  );
}
