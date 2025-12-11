import { useState, useEffect, useCallback, useRef } from 'react';
import { ThrowbackData } from '@/types/vatsim';
import { ControllerSlide } from './ControllerSlide';
import { AircraftSlide } from './AircraftSlide';
import { AirportsSlide } from './AirportsSlide';
import { RoutesSlide } from './RoutesSlide';
import { SlideNavigation } from './SlideNavigation';
import { ShareButton } from './ShareButton';
import { soundManager } from '@/lib/sounds';
import { cn } from '@/lib/utils';

interface ThrowbackViewerProps {
  data: ThrowbackData;
}

export function ThrowbackViewer({ data }: ThrowbackViewerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const totalSlides = 4;
  const previousSlideRef = useRef(0);

  // Play intro animation and sound on mount
  useEffect(() => {
    soundManager.playSuccess();
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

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

  const slides = [
    <ControllerSlide key="controller" data={data.atc_session_rankings || []} />,
    <AircraftSlide key="aircraft" data={data.flight_aircraft_ranking || []} />,
    <AirportsSlide key="airports" departures={data.flight_departure_airport_ranking || []} arrivals={data.flight_destination_airport_ranking || []} />,
    <RoutesSlide key="routes" data={data.flight_pair_ranking || []} />
  ];

  if (showIntro) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center animate-scale-in">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow animate-glow-pulse">
            <span className="text-4xl">✈️</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Your VATSIM Throwback</h1>
          <p className="text-muted-foreground">CID: {data.cid}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Share button */}
      <div className="absolute top-4 right-4 z-20">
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
              "min-w-full min-h-screen transition-all duration-500",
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
