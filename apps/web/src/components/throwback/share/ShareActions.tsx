import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';
import { DownloadIcon, PillButton } from '../primitives';

/** The actions that need the image built first. */
export type ImageAction = 'save' | 'share' | 'copy';

interface ShareActionsProps {
  /** The action whose image is being built, if any: every button waits for it. */
  busy: ImageAction | null;
  onSave: () => void;
  /** Left out when the device has no share sheet for files. */
  onShare?: () => void;
  /** Given in the browsers built into social apps, which can neither save nor share images: then it is the only action. */
  onOpenInBrowser?: () => void;
  /** Left out when the browser cannot put images on the clipboard. */
  onCopyImage?: () => void;
  onCopyLink: () => void;
  className?: string;
}

/**
 * Save, share, copy. Phones show "Share to…" beside "Copy link" as in the phone design;
 * wide screens show "Copy image" and "Copy link", with "Share to…" underneath when it exists.
 * In-app browsers (Instagram…) show only "Open in browser to share", with a line on why.
 */
export function ShareActions({ busy, onSave, onShare, onOpenInBrowser, onCopyImage, onCopyLink, className }: ShareActionsProps) {
  const { t } = useTranslation();
  const copy = t.share.actions;
  const waiting = busy !== null;

  if (onOpenInBrowser) {
    return (
      <div className={cn('flex flex-col gap-2.5', className)}>
        <PillButton size="lg" fullWidth onClick={onOpenInBrowser}>
          {copy.openInBrowser}
        </PillButton>
        <p className="text-center text-[13px] font-medium text-tb-muted">{copy.inAppHint}</p>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <PillButton size="lg" fullWidth disabled={waiting} aria-busy={busy === 'save'} onClick={onSave}>
        {busy === 'save' ? (
          <Busy label={copy.busy} />
        ) : (
          <>
            <DownloadIcon strokeWidth={2.2} />
            <span className="lg:hidden">{copy.save}</span>
            <span className="hidden lg:inline">{copy.download}</span>
          </>
        )}
      </PillButton>

      <div className="grid grid-cols-2 gap-2.5">
        {onShare && (
          <PillButton variant="secondary" fullWidth disabled={waiting} aria-busy={busy === 'share'} onClick={onShare} className="min-w-0 px-3 lg:order-last lg:col-span-2">
            {busy === 'share' ? <Busy label={copy.busy} /> : copy.share}
          </PillButton>
        )}
        {onCopyImage && (
          <PillButton variant="secondary" fullWidth disabled={waiting} aria-busy={busy === 'copy'} onClick={onCopyImage} className={cn('min-w-0 px-3', onShare && 'hidden lg:inline-flex')}>
            {busy === 'copy' ? <Busy label={copy.busy} /> : copy.copyImage}
          </PillButton>
        )}
        <PillButton variant="secondary" fullWidth disabled={waiting} onClick={onCopyLink} className={cn('min-w-0 px-3', !onCopyImage && (onShare ? 'lg:col-span-2' : 'col-span-2'))}>
          {copy.copyLink}
        </PillButton>
      </div>
    </div>
  );
}

function Busy({ label }: { label: ReactNode }) {
  return (
    <>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true" className="animate-spin">
        <path d="M12 3a9 9 0 1 0 9 9" />
      </svg>
      {label}
    </>
  );
}
