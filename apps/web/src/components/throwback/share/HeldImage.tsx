import { useEffect, useId } from 'react';
import { useTranslation } from '@/lib/i18n';
import { CloseIcon, IconButton, PillButton } from '../primitives';

interface HeldImageProps {
  /** The card as a data: URL. */
  src: string;
  alt: string;
  onClose: () => void;
}

/**
 * The finished card, full screen, for browsers that drop downloads (Instagram's and other in-app browsers).
 * Pressing and holding it opens the phone's own menu, which saves it to the photos.
 */
export function HeldImage({ src, alt, onClose }: HeldImageProps) {
  const { t } = useTranslation();
  const copy = t.share.heldImage;
  const hintId = useId();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby={hintId} className="fixed inset-0 z-50 flex flex-col items-center gap-4 bg-[#050A2D]/95 px-[18px] pb-[18px] pt-3.5 backdrop-blur-md">
      <div className="flex w-full max-w-[480px] shrink-0 items-center gap-2">
        <p id={hintId} className="min-w-0 flex-1 text-[15px] font-semibold leading-snug">
          {copy.hint}
        </p>
        <IconButton label={copy.close} onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </div>
      {/* No pointer handlers on the image: the long press belongs to the browser. */}
      <img src={src} alt={alt} className="min-h-0 w-auto max-w-full flex-1 rounded-[18px] object-contain" style={{ WebkitTouchCallout: 'default' }} />
      <PillButton variant="secondary" fullWidth autoFocus onClick={onClose} className="max-w-[480px] shrink-0">
        {copy.done}
      </PillButton>
    </div>
  );
}
