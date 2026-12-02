import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { ShareFormat } from './formats';

interface CardPreviewProps {
  format: ShareFormat;
  /** Describes the card to screen readers: the preview is one image to them. */
  label: string;
  /** Changes when a different card is shown (format or theme), so it fades in again. */
  revision: string;
  /** The card, at its design size. */
  children: ReactNode;
  /** Sizes the area the preview may fill. It must not depend on the content. */
  className?: string;
}

/**
 * Shows a card scaled down to fit the space available, keeping its aspect ratio.
 * The card itself is never resized: it is laid out at its design size and shrunk with a
 * transform, so the preview is exactly the image that will be exported.
 */
export function CardPreview({ format, label, revision, children, className }: CardPreviewProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const element = areaRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setArea({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Never enlarged: the design size is the sharpest the preview needs to be.
  const scale = area ? Math.min(area.width / format.width, area.height / format.height, 1) : 0;

  return (
    <div ref={areaRef} className={cn('flex items-center justify-center', className)}>
      {scale > 0 && (
        <div
          role="img"
          aria-label={label}
          className="shrink-0 overflow-hidden rounded-[10px] shadow-[0_18px_40px_rgba(0,0,0,.45)] transition-[width,height] duration-300 ease-out-expo lg:rounded-[24px] lg:shadow-[0_30px_70px_rgba(0,0,0,.5)]"
          style={{ width: format.width * scale, height: format.height * scale }}
        >
          <div key={revision} className="origin-top-left animate-tb-fade" style={{ width: format.width, height: format.height, transform: `scale(${scale})` }}>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
