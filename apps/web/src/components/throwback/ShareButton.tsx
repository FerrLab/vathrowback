import { useState, useRef } from 'react';
import { Share2, Download, Loader2, Twitter, Facebook, Trophy, Plane, Radio, MapPin, Route, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import html2canvas from 'html2canvas';
import { ThrowbackData } from '@/types/vatsim';
import { formatDuration } from '@/lib/format';

interface ShareButtonProps {
  data: ThrowbackData;
  currentSlide: number;
}

export function ShareButton({ data, currentSlide }: ShareButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const totalAtcTime = (data.atc_session_rankings || []).reduce((sum, s) => sum + s.total_duration, 0);
  const totalSessions = (data.atc_session_rankings || []).reduce((sum, s) => sum + s.sessions, 0);
  const totalFlights = (data.flight_aircraft_ranking || []).reduce((sum, a) => sum + a.operations, 0);
  const topPosition = (data.atc_session_rankings || [])[0];
  const topAircraft = (data.flight_aircraft_ranking || [])[0];
  const topRoute = (data.flight_pair_ranking || [])[0];
  const uniqueAirports = new Set([
    ...(data.flight_departure_airport_ranking || []).map(d => d.icao),
    ...(data.flight_destination_airport_ranking || []).map(a => a.icao)
  ]).size;
  const uniqueRoutes = (data.flight_pair_ranking || []).length;

  const generateImage = async () => {
    if (!cardRef.current) return;
    
    setIsGenerating(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#050a14',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const imageUrl = canvas.toDataURL('image/png');
      setGeneratedImage(imageUrl);
    } catch (error) {
      console.error('Failed to generate image:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setGeneratedImage(null);
      setTimeout(generateImage, 100);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.download = `vatsim-throwback-${data.cid}.png`;
    link.href = generatedImage;
    link.click();
  };

  const shareToTwitter = () => {
    const text = `Check out my VATSIM Throwback! 🛫\n\n✈️ ${totalFlights} flights\n🎧 ${formatDuration(totalAtcTime)} on ATC\n🏆 Top position: ${topPosition?.callsign || 'N/A'}\n\n#VATSIM #FlightSim #VATSIMThrowback`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const shareToFacebook = () => {
    const url = window.location.href;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
  };

  // VATSIM themed colors
  const primaryColor = '#00B4FF'; // VATSIM cyan
  const accentColor = '#29B473'; // VATSIM green
  const warningColor = '#F59E0B';
  const bgColor = '#050a14';
  const cardBg = 'rgba(0, 180, 255, 0.05)';
  const textColor = '#E2E8F0';
  const mutedColor = '#94A3B8';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2 bg-card/50 border-border/50 hover:bg-card/80"
        >
          <Share2 className="w-4 h-4" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg bg-background border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-foreground">Share Your Throwback</DialogTitle>
        </DialogHeader>

        {/* Hidden 9:16 card for image generation - styled like summary slide */}
        <div className="absolute -left-[9999px]">
          <div 
            ref={cardRef} 
            className="w-[540px] h-[960px] p-8 flex flex-col"
            style={{ 
              fontFamily: 'system-ui, sans-serif',
              background: `linear-gradient(180deg, ${bgColor} 0%, #0a1628 50%, ${bgColor} 100%)`,
            }}
          >
            {/* Header with Trophy */}
            <div className="text-center mb-6">
              <div 
                className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ 
                  background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
                  boxShadow: `0 0 40px ${primaryColor}40`
                }}
              >
                <Trophy style={{ width: 40, height: 40, color: 'white' }} />
              </div>
              <h1 className="text-3xl font-bold mb-1" style={{ 
                background: `linear-gradient(90deg, ${primaryColor}, ${accentColor}, ${primaryColor})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Your Year in Review
              </h1>
              <p className="text-base" style={{ color: mutedColor }}>CID: {data.cid} • 2024</p>
            </div>

            {/* Main Stats Grid - 2x2 */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="rounded-xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${primaryColor}30` }}>
                <div className="flex justify-center mb-2">
                  <Radio style={{ width: 20, height: 20, color: primaryColor }} />
                </div>
                <p className="text-2xl font-bold" style={{ color: primaryColor }}>{formatDuration(totalAtcTime)}</p>
                <p className="text-xs" style={{ color: mutedColor }}>ATC Time</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${accentColor}30` }}>
                <div className="flex justify-center mb-2">
                  <Plane style={{ width: 20, height: 20, color: accentColor }} />
                </div>
                <p className="text-2xl font-bold" style={{ color: accentColor }}>{totalFlights}</p>
                <p className="text-xs" style={{ color: mutedColor }}>Flights</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${accentColor}30` }}>
                <div className="flex justify-center mb-2">
                  <MapPin style={{ width: 20, height: 20, color: accentColor }} />
                </div>
                <p className="text-2xl font-bold" style={{ color: accentColor }}>{uniqueAirports}</p>
                <p className="text-xs" style={{ color: mutedColor }}>Airports</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${warningColor}30` }}>
                <div className="flex justify-center mb-2">
                  <Route style={{ width: 20, height: 20, color: warningColor }} />
                </div>
                <p className="text-2xl font-bold" style={{ color: warningColor }}>{uniqueRoutes}</p>
                <p className="text-xs" style={{ color: mutedColor }}>Routes</p>
              </div>
            </div>

            {/* Top Achievements */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Star style={{ width: 16, height: 16, color: warningColor }} />
                <span className="text-sm font-semibold" style={{ color: textColor }}>Top Achievements</span>
              </div>
              
              <div className="space-y-2">
                {topPosition && (
                  <div className="rounded-lg p-3" style={{ background: `${primaryColor}10`, border: `1px solid ${primaryColor}20` }}>
                    <div className="flex items-center gap-2 mb-1">
                      <Radio style={{ width: 14, height: 14, color: primaryColor }} />
                      <span className="text-xs" style={{ color: mutedColor }}>Favorite Position</span>
                    </div>
                    <p className="font-mono font-bold" style={{ color: textColor }}>{topPosition.callsign}</p>
                    <p className="text-xs" style={{ color: primaryColor }}>{formatDuration(topPosition.total_duration)} • {topPosition.sessions} sessions</p>
                  </div>
                )}
                
                {topAircraft && (
                  <div className="rounded-lg p-3" style={{ background: `${accentColor}10`, border: `1px solid ${accentColor}20` }}>
                    <div className="flex items-center gap-2 mb-1">
                      <Plane style={{ width: 14, height: 14, color: accentColor }} />
                      <span className="text-xs" style={{ color: mutedColor }}>Most Flown Aircraft</span>
                    </div>
                    <p className="font-mono font-bold" style={{ color: textColor }}>{topAircraft.icao}</p>
                    <p className="text-xs" style={{ color: accentColor }}>{topAircraft.operations} flights • {formatDuration(topAircraft.total_duration)}</p>
                  </div>
                )}
                
                {topRoute && (
                  <div className="rounded-lg p-3" style={{ background: `${warningColor}10`, border: `1px solid ${warningColor}20` }}>
                    <div className="flex items-center gap-2 mb-1">
                      <Route style={{ width: 14, height: 14, color: warningColor }} />
                      <span className="text-xs" style={{ color: mutedColor }}>Favorite Route</span>
                    </div>
                    <p className="font-mono font-bold" style={{ color: textColor }}>{topRoute.departure} → {topRoute.destination}</p>
                    <p className="text-xs" style={{ color: warningColor }}>{topRoute.operations} times • {formatDuration(topRoute.total_duration)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Secondary stats row */}
            <div className="grid grid-cols-2 gap-2 mb-6">
              <div className="rounded-lg p-2 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p className="text-lg font-bold" style={{ color: textColor }}>{totalSessions}</p>
                <p className="text-xs" style={{ color: mutedColor }}>ATC Sessions</p>
              </div>
              <div className="rounded-lg p-2 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p className="text-lg font-bold" style={{ color: textColor }}>{(data.atc_session_rankings || []).length}</p>
                <p className="text-xs" style={{ color: mutedColor }}>ATC Positions</p>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto text-center">
              <p className="text-sm mb-1" style={{ color: mutedColor }}>
                Thanks for being part of <span style={{ color: primaryColor, fontWeight: 600 }}>VATSIM</span> in 2024!
              </p>
              <p className="text-xs" style={{ color: `${mutedColor}80` }}>vathrowback.ferrlab.com</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Preview */}
          <div className="rounded-lg overflow-hidden border border-border/50 bg-card/30 flex justify-center">
            {isGenerating ? (
              <div className="h-64 w-36 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : generatedImage ? (
              <img src={generatedImage} alt="Throwback preview" className="max-h-[400px] w-auto" />
            ) : (
              <div className="h-64 w-36 flex items-center justify-center text-muted-foreground">
                Generating preview...
              </div>
            )}
          </div>

          {/* Share buttons */}
          <div className="grid grid-cols-3 gap-3">
            <Button
              onClick={shareToTwitter}
              className="gap-2 bg-[#1DA1F2] hover:bg-[#1a8cd8] text-white"
            >
              <Twitter className="w-4 h-4" />
              Twitter
            </Button>
            <Button
              onClick={shareToFacebook}
              className="gap-2 bg-[#4267B2] hover:bg-[#365899] text-white"
            >
              <Facebook className="w-4 h-4" />
              Facebook
            </Button>
            <Button
              onClick={downloadImage}
              disabled={!generatedImage}
              className="gap-2"
              variant="outline"
            >
              <Download className="w-4 h-4" />
              Download
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
