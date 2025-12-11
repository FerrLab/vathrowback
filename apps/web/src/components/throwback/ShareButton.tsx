import { useState, useRef, useEffect } from 'react';
import { Share2, Download, Loader2, Twitter, Facebook, Headphones, Plane, MapPin, Route } from 'lucide-react';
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
  const totalFlights = (data.flight_aircraft_ranking || []).reduce((sum, a) => sum + a.operations, 0);
  const topPositions = (data.atc_session_rankings || []).slice(0, 3);
  const topAircraft = (data.flight_aircraft_ranking || []).slice(0, 3);
  const topDepartures = (data.flight_departure_airport_ranking || []).slice(0, 3);
  const topArrivals = (data.flight_destination_airport_ranking || []).slice(0, 3);
  const topRoutes = (data.flight_pair_ranking || []).slice(0, 3);
  const uniqueAirports = new Set([
    ...(data.flight_departure_airport_ranking || []).map(d => d.icao),
    ...(data.flight_destination_airport_ranking || []).map(a => a.icao)
  ]).size;

  const generateImage = async () => {
    if (!cardRef.current) return;
    
    setIsGenerating(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0a0f1a',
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
    const text = `Check out my VATSIM Throwback! 🛫\n\n✈️ ${totalFlights} flights\n🎧 ${formatDuration(totalAtcTime)} on ATC\n🏆 Top position: ${topPositions[0]?.callsign || 'N/A'}\n\n#VATSIM #FlightSim #VATSIMThrowback`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const shareToFacebook = () => {
    const url = window.location.href;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
  };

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

        {/* Hidden 9:16 card for image generation */}
        <div className="absolute -left-[9999px]">
          <div 
            ref={cardRef} 
            className="w-[540px] h-[960px] p-6 flex flex-col"
            style={{ 
              fontFamily: 'system-ui, sans-serif',
              background: 'linear-gradient(180deg, #0a0f1a 0%, #0f172a 50%, #0a0f1a 100%)',
            }}
          >
            {/* Header */}
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <Plane className="w-8 h-8 text-white transform -rotate-45" />
              </div>
              <h1 className="text-2xl font-bold" style={{ color: '#6366f1' }}>VATSIM Throwback</h1>
              <p className="text-sm" style={{ color: '#94a3b8' }}>CID: {data.cid}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                <p className="text-2xl font-bold" style={{ color: '#6366f1' }}>{formatDuration(totalAtcTime)}</p>
                <p className="text-xs" style={{ color: '#94a3b8' }}>ATC Time</p>
              </div>
              <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                <p className="text-2xl font-bold" style={{ color: '#8b5cf6' }}>{totalFlights}</p>
                <p className="text-xs" style={{ color: '#94a3b8' }}>Flights</p>
              </div>
              <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                <p className="text-2xl font-bold" style={{ color: '#22c55e' }}>{uniqueAirports}</p>
                <p className="text-xs" style={{ color: '#94a3b8' }}>Airports</p>
              </div>
              <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(249, 115, 22, 0.1)', border: '1px solid rgba(249, 115, 22, 0.2)' }}>
                <p className="text-2xl font-bold" style={{ color: '#f97316' }}>{(data.atc_session_rankings || []).reduce((sum, s) => sum + s.sessions, 0)}</p>
                <p className="text-xs" style={{ color: '#94a3b8' }}>Sessions</p>
              </div>
            </div>

            {/* Top Positions */}
            {topPositions.length > 0 && (
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Headphones className="w-4 h-4" style={{ color: '#6366f1' }} />
                  <span className="text-xs font-semibold" style={{ color: '#e2e8f0' }}>Top ATC Positions</span>
                </div>
                <div className="space-y-1">
                  {topPositions.map((pos, i) => (
                    <div key={pos.id} className="flex justify-between items-center rounded px-2 py-1" style={{ background: 'rgba(255,255,255,0.03)' }}>
                      <span className="font-mono text-sm" style={{ color: '#e2e8f0' }}>{i + 1}. {pos.callsign}</span>
                      <span className="text-xs" style={{ color: '#6366f1' }}>{formatDuration(pos.total_duration)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top Aircraft */}
            {topAircraft.length > 0 && (
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Plane className="w-4 h-4" style={{ color: '#8b5cf6' }} />
                  <span className="text-xs font-semibold" style={{ color: '#e2e8f0' }}>Top Aircraft</span>
                </div>
                <div className="space-y-1">
                  {topAircraft.map((aircraft, i) => (
                    <div key={aircraft.id} className="flex justify-between items-center rounded px-2 py-1" style={{ background: 'rgba(255,255,255,0.03)' }}>
                      <span className="font-mono text-sm" style={{ color: '#e2e8f0' }}>{i + 1}. {aircraft.icao}</span>
                      <span className="text-xs" style={{ color: '#8b5cf6' }}>{aircraft.operations} flights</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top Airports */}
            {(topDepartures.length > 0 || topArrivals.length > 0) && (
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4" style={{ color: '#22c55e' }} />
                  <span className="text-xs font-semibold" style={{ color: '#e2e8f0' }}>Top Airports</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <p className="text-xs" style={{ color: '#94a3b8' }}>Departures</p>
                    {topDepartures.slice(0, 2).map((dep, i) => (
                      <div key={dep.id} className="font-mono text-xs" style={{ color: '#e2e8f0' }}>{dep.icao} ({dep.departures})</div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs" style={{ color: '#94a3b8' }}>Arrivals</p>
                    {topArrivals.slice(0, 2).map((arr, i) => (
                      <div key={arr.id} className="font-mono text-xs" style={{ color: '#e2e8f0' }}>{arr.icao} ({arr.arrivals})</div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Top Routes */}
            {topRoutes.length > 0 && (
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Route className="w-4 h-4" style={{ color: '#f97316' }} />
                  <span className="text-xs font-semibold" style={{ color: '#e2e8f0' }}>Top Routes</span>
                </div>
                <div className="space-y-1">
                  {topRoutes.map((route, i) => (
                    <div key={route.id} className="flex justify-between items-center rounded px-2 py-1" style={{ background: 'rgba(255,255,255,0.03)' }}>
                      <span className="font-mono text-sm" style={{ color: '#e2e8f0' }}>{route.departure} → {route.destination}</span>
                      <span className="text-xs" style={{ color: '#f97316' }}>{route.operations}x</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="mt-auto text-center">
              <p className="text-xs" style={{ color: '#64748b' }}>vathrowback.ferrlab.com</p>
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
