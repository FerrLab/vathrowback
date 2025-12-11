import { useState } from 'react';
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
  currentSlide: number;
}

const slideNames = ['Controller Stats', 'Aircraft Stats', 'Airport Stats', 'Route Stats'];

export function ShareButton({ data, currentSlide }: ShareButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const totalAtcTime = (data.atc_session_rankings || []).reduce((sum, s) => sum + s.total_duration, 0);
  const totalFlights = (data.flight_aircraft_ranking || []).reduce((sum, a) => sum + a.operations, 0);
  const topPosition = data.atc_session_rankings?.[0]?.callsign || 'N/A';
  const topAircraft = data.flight_aircraft_ranking?.[0]?.icao || 'N/A';

  const generateImage = async () => {
    // Find the current slide element
    const slideContainer = document.querySelector(`[data-slide="${currentSlide}"]`);
    if (!slideContainer) return;
    
    setIsGenerating(true);
    try {
      const canvas = await html2canvas(slideContainer as HTMLElement, {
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
    link.download = `vatsim-throwback-${data.cid}-${slideNames[currentSlide].toLowerCase().replace(' ', '-')}.png`;
    link.href = generatedImage;
    link.click();
  };

  const shareToTwitter = () => {
    const text = `Check out my VATSIM Throwback - ${slideNames[currentSlide]}! 🛫\n\n✈️ ${totalFlights} flights\n🎧 ${formatDuration(totalAtcTime)} on ATC\n🏆 Top position: ${topPosition}\n\n#VATSIM #FlightSim #VATSIMThrowback`;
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
          <DialogTitle className="text-foreground">Share: {slideNames[currentSlide]}</DialogTitle>
        </DialogHeader>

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
