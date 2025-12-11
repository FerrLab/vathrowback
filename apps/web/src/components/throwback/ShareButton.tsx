import { useState, useRef } from 'react';
import { Share2, Download, Loader2, Twitter, Facebook } from 'lucide-react';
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
}

export function ShareButton({ data }: ShareButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const totalAtcTime = (data.atc_session_rankings || []).reduce((sum, s) => sum + s.total_duration, 0);
  const totalFlights = (data.flight_aircraft_ranking || []).reduce((sum, a) => sum + a.operations, 0);
  const topPosition = data.atc_session_rankings?.[0]?.callsign || 'N/A';
  const topAircraft = data.flight_aircraft_ranking?.[0]?.icao || 'N/A';

  const generateImage = async () => {
    if (!cardRef.current) return;
    
    setIsGenerating(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0a0f1a',
        scale: 2,
        useCORS: true,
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
    if (isOpen && !generatedImage) {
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
    const text = `Check out my VATSIM Throwback! 🛫\n\n✈️ ${totalFlights} flights\n🎧 ${formatDuration(totalAtcTime)} on ATC\n🏆 Top position: ${topPosition}\n\n#VATSIM #FlightSim #VATSIMThrowback`;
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
      <DialogContent className="sm:max-w-md bg-background border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">Share Your Throwback</DialogTitle>
        </DialogHeader>
        
        {/* Hidden card for image generation */}
        <div className="absolute -left-[9999px]">
          <div 
            ref={cardRef} 
            className="w-[600px] p-8 bg-gradient-to-br from-background via-card to-background"
            style={{ fontFamily: 'system-ui, sans-serif' }}
          >
            <div className="text-center mb-6">
              <h1 className="text-3xl font-bold text-primary mb-2">VATSIM Throwback</h1>
              <p className="text-muted-foreground">CID: {data.cid}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-card/50 rounded-lg p-4 border border-border/50">
                <p className="text-4xl font-bold text-primary">{formatDuration(totalAtcTime)}</p>
                <p className="text-sm text-muted-foreground">Time on ATC</p>
              </div>
              <div className="bg-card/50 rounded-lg p-4 border border-border/50">
                <p className="text-4xl font-bold text-accent">{totalFlights}</p>
                <p className="text-sm text-muted-foreground">Total Flights</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-card/30 rounded-lg p-3 border border-border/50">
                <span className="text-muted-foreground">Top Position</span>
                <span className="font-mono font-bold text-foreground">{topPosition}</span>
              </div>
              <div className="flex justify-between items-center bg-card/30 rounded-lg p-3 border border-border/50">
                <span className="text-muted-foreground">Favorite Aircraft</span>
                <span className="font-mono font-bold text-foreground">{topAircraft}</span>
              </div>
            </div>
            
            <div className="mt-6 text-center text-xs text-muted-foreground">
              vathrowback.ferrlab.com
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Preview */}
          <div className="rounded-lg overflow-hidden border border-border/50 bg-card/30">
            {isGenerating ? (
              <div className="h-48 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : generatedImage ? (
              <img src={generatedImage} alt="Throwback preview" className="w-full" />
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground">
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
