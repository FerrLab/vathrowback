import { useState, useEffect, useCallback, useRef } from 'react';
import { ThrowbackData } from '@/types/vatsim';
import { ControllerSlide } from './ControllerSlide';
import { AircraftSlide } from './AircraftSlide';
import { AirportsSlide } from './AirportsSlide';
import { RoutesSlide } from './RoutesSlide';
import { SummarySlide } from './SummarySlide';
import { IntroAnimation } from './IntroAnimation';
import { SlideNavigation } from './SlideNavigation';
import { ShareButton } from './ShareButton';
import { soundManager } from '@/lib/sounds';
import { useSwipeGesture } from '@/hooks/useSwipeGesture';
import { cn } from '@/lib/utils';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ThrowbackViewerProps {
  data: ThrowbackData;
}

const SLIDE_AMBIENT_MAP = ['atc', 'aircraft', 'airport', 'route', 'summary'] as const;

export function ThrowbackViewer({ data }: ThrowbackViewerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const totalSlides = 5;
  const previousSlideRef = useRef(0);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const newMuted = !prev;
      soundManager.setMuted(newMuted);
      return newMuted;
    });
  }, []);

  // Handle intro animation complete
  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    soundManager.startAmbient(SLIDE_AMBIENT_MAP[0]);
  }, []);

  // Start background music once when intro ends
  useEffect(() => {
    if (!showIntro) {
      soundManager.startBackgroundMusic();
    }
    return () => {
      soundManager.stopBackgroundMusic();
    };
  }, [showIntro]);

  // Update ambient sound when slide changes
  useEffect(() => {
    if (!showIntro) {
      soundManager.startAmbient(SLIDE_AMBIENT_MAP[currentSlide]);
    }
    return () => {
      soundManager.stopAmbient();
    };
  }, [currentSlide, showIntro]);

  const changeSlide = useCallback((newSlide: number) => {
    if (isAnimating || newSlide === currentSlide) return;
    
    setIsAnimating(true);
    soundManager.playWhoosh();
    previousSlideRef.current = currentSlide;
    setCurrentSlide(newSlide);
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 500);
  }, [currentSlide, isAnimating]);

  const handlePrevious = useCallback(() => {
    if (currentSlide > 0) {
      changeSlide(currentSlide - 1);
    }
  }, [currentSlide, changeSlide]);

  const handleNext = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      changeSlide(currentSlide + 1);
    }
  }, [currentSlide, changeSlide]);

  const handleDotClick = useCallback((index: number) => {
    changeSlide(index);
  }, [changeSlide]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrevious();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrevious, handleNext]);

  // Swipe navigation for mobile
  useSwipeGesture({
    onSwipeLeft: handleNext,
    onSwipeRight: handlePrevious,
    threshold: 50,
  });

  const slides = [
    <ControllerSlide key="controller" data={data.atc_session_rankings || []} />,
    <AircraftSlide key="aircraft" data={data.flight_aircraft_ranking || []} />,
    <AirportsSlide key="airports" departures={data.flight_departure_airport_ranking || []} arrivals={data.flight_destination_airport_ranking || []} />,
    <RoutesSlide key="routes" data={data.flight_pair_ranking || []} />,
    <SummarySlide key="summary" data={data} />
  ];

  if (showIntro) {
    return <IntroAnimation cid={data.cid} onComplete={handleIntroComplete} />;
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Top right buttons */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleMute}
          className="gap-2 bg-card/50 border-border/50 hover:bg-card/80"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </Button>
        <ShareButton data={data} currentSlide={currentSlide} />
      </div>

      {/* Slides */}
      <div 
        className={cn(
          "flex transition-transform duration-500 ease-out",
          isAnimating && "pointer-events-none"
        )}
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div 
            key={index}
            data-slide={index}
            className={cn(
              "min-w-full min-h-screen pt-16 pb-24 transition-all duration-500",
              currentSlide === index 
                ? "opacity-100 scale-100" 
                : "opacity-30 scale-95"
            )}
          >
            {slide}
          </div>
        ))}
      </div>

      {/* Navigation */}
      <SlideNavigation
        currentSlide={currentSlide}
        totalSlides={totalSlides}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onDotClick={handleDotClick}
      />
    </div>
  );
}
