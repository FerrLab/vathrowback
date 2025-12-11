import { useState, useEffect, useCallback } from 'react';
import { ThrowbackData } from '@/types/vatsim';
import { ControllerSlide } from './ControllerSlide';
import { AircraftSlide } from './AircraftSlide';
import { AirportsSlide } from './AirportsSlide';
import { RoutesSlide } from './RoutesSlide';
import { SlideNavigation } from './SlideNavigation';
import { ShareButton } from './ShareButton';
import { cn } from '@/lib/utils';

interface ThrowbackViewerProps {
  data: ThrowbackData;
}

export function ThrowbackViewer({ data }: ThrowbackViewerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = 4;

  const handlePrevious = useCallback(() => {
    setCurrentSlide(prev => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setCurrentSlide(prev => Math.min(totalSlides - 1, prev + 1));
  }, []);

  const handleDotClick = useCallback((index: number) => {
    setCurrentSlide(index);
  }, []);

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

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Share button */}
      <div className="absolute top-4 right-4 z-20">
        <ShareButton data={data} />
      </div>

      {/* Slides */}
      <div 
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div 
            key={index} 
            className={cn(
              "min-w-full transition-opacity duration-300",
              currentSlide === index ? "opacity-100" : "opacity-50"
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
