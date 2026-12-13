import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { ThrowbackData, ThrowbackStats } from '@/types/throwback';
import { cn } from '@/lib/utils';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { soundManager } from '@/lib/sounds';
import { BrandLockup, ChevronLeftIcon, IconButton } from '../primitives';
import { CardPreview } from './CardPreview';
import { FormatTabs } from './FormatTabs';
import { HeldImage } from './HeldImage';
import { ShareActions, type ImageAction } from './ShareActions';
import { ShareCard } from './ShareCard';
import { CaptionField, IncludeOptions, SECTION_LABEL, ThemePills } from './StudioControls';
import { buildCardModel, defaultCaption, type ShareOptions } from './cardModel';
import { canCopyImages, canShare, canShareImages, copyImage, copyText, downloadImage, imageDataUrl, imageFileName, inAppBrowser, openInBrowser, prepareExport, renderCardImage, shareImage, shareLink } from './exportImage';
import { exportSize, formatById, type ShareFormatId } from './formats';
import { themeById, type ShareThemeId } from './themes';

export interface ShareStudioProps {
  data: ThrowbackData;
  stats: ThrowbackStats;
  /** Return to the replay. */
  onBack: () => void;
}

/**
 * Pick a format and a theme, then save, share or copy the card as an image.
 * One layout for every screen: controls around the preview on phones, a side panel from `lg` up.
 */
export function ShareStudio({ data, stats, onBack }: ShareStudioProps) {
  const { t, language } = useTranslation();
  const copy = t.share;
  const id = useId();
  const previewId = `${id}-preview`;
  const tabPrefix = `${id}-format`;

  const [formatId, setFormatId] = useState<ShareFormatId>('story');
  const [themeId, setThemeId] = useState<ShareThemeId>('night');
  const [options, setOptions] = useState<ShareOptions>({ showCid: true, showArchetype: true, showRoute: true });
  // Null until the member types in the caption field: until then the caption follows the data and the language.
  const [editedCaption, setEditedCaption] = useState<string | null>(null);
  const [busy, setBusy] = useState<ImageAction | null>(null);
  // The card shown full screen for a long press, in browsers that drop downloads.
  const [heldImage, setHeldImage] = useState<string | null>(null);
  const [support] = useState(() => ({ share: canShare(), shareImage: canShareImages(), copyImage: canCopyImages(), inApp: inAppBrowser() }));

  const format = formatById(formatId);
  const theme = themeById(themeId);
  const model = buildCardModel(data, stats, options, t, language);
  const caption = editedCaption ?? defaultCaption(data, stats, t, language);
  const fileName = imageFileName(data.year, model.cid, formatId);
  const link = `${window.location.origin}/?cid=${data.cid}`;

  // The card that gets exported: same component as the preview, unscaled and off screen.
  const exportRef = useRef<HTMLDivElement>(null);
  // The last image built, reused while nothing on the card changes (save, then share, then copy).
  const built = useRef<{ key: string; image: Blob } | null>(null);
  const cardKey = [formatId, themeId, language, options.showCid, options.showArchetype, options.showRoute].join('|');

  useEffect(() => {
    if (exportRef.current) prepareExport(exportRef.current);
  }, []);

  const buildImage = async (): Promise<Blob> => {
    if (built.current?.key === cardKey) return built.current.image;
    if (!exportRef.current) throw new Error('The share card is not on the page');

    const image = await renderCardImage(exportRef.current, format);
    built.current = { key: cardKey, image };
    return image;
  };

  /** Run an action that needs the image: buttons wait meanwhile, and a failure becomes a toast. */
  const run = async (action: ImageAction, task: () => Promise<void>) => {
    if (busy) return;
    setBusy(action);
    try {
      await task();
    } catch (error) {
      console.error('Share studio:', error);
      toast.error(action === 'copy' ? copy.toasts.copyFailed : copy.toasts.imageFailed);
    } finally {
      setBusy(null);
    }
  };

  const save = () =>
    run('save', async () => {
      // Instagram's browser and the like drop downloads: show the card, to be saved with a long press.
      if (support.inApp) {
        setHeldImage(await imageDataUrl(await buildImage()));
        return;
      }
      downloadImage(await buildImage(), fileName);
      soundManager.playSuccess();
      toast.success(copy.toasts.saved);
    });

  const share = () =>
    run('share', async () => {
      const title = fill(copy.shareTitle, { year: data.year });
      const wasBuilt = built.current?.key === cardKey;
      // Sheets that take no files (Firefox, in-app browsers) get the caption and the link, without waiting for the image.
      const outcome = await (support.shareImage ? shareImage(await buildImage(), fileName, caption, title) : shareLink(link, caption, title)).catch((error) => {
        console.error('Share studio:', error);
        return 'failed' as const;
      });

      // A browser refuses the sheet when building the image outlived the tap. The image is ready now, so the next tap opens it at once.
      if (outcome === 'blocked' && support.shareImage && !wasBuilt) toast(copy.toasts.shareReady);
      else if (outcome === 'blocked' || outcome === 'failed') toast.error(copy.toasts.shareFailed);
    });

  const copyCard = () =>
    run('copy', async () => {
      await copyImage(buildImage());
      toast.success(copy.toasts.imageCopied);
    });

  const copyToClipboard = async (text: string, done: string) => {
    try {
      await copyText(text);
      toast.success(done);
    } catch (error) {
      console.error('Share studio:', error);
      toast.error(copy.toasts.copyFailed);
    }
  };

  const closeHeldImage = useCallback(() => setHeldImage(null), []);

  const chooseFormat = (next: ShareFormatId) => {
    if (next !== formatId) soundManager.playClick();
    setFormatId(next);
  };

  const chooseTheme = (next: ShareThemeId) => {
    if (next !== themeId) soundManager.playClick();
    setThemeId(next);
  };

  return (
    <div className="tb-screen lg:tb-screen-wide min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-3.5 px-[18px] pb-[18px] pt-3.5 lg:max-w-[1344px] lg:gap-7 lg:px-8 lg:pb-8 lg:pt-6">
        <header className="flex h-11 shrink-0 items-center gap-2 lg:tb-glass lg:h-auto lg:gap-3.5 lg:rounded-full lg:py-2 lg:pl-2 lg:pr-[18px]">
          <IconButton label={copy.back} onClick={onBack}>
            <ChevronLeftIcon />
          </IconButton>
          <h1 className="min-w-0 flex-1 truncate text-[22px] font-extrabold tracking-[-0.02em]">{copy.title}</h1>
          <BrandLockup logo="wordmark" className="hidden lg:inline-flex" />
        </header>

        <main className="flex flex-1 flex-col gap-3.5 lg:flex-row lg:gap-7">
          <section
            id={previewId}
            role="tabpanel"
            aria-labelledby={`${tabPrefix}-${formatId}`}
            className="tb-glass relative order-2 min-h-[300px] flex-1 rounded-[30px] lg:order-none lg:min-h-[min(640px,calc(100dvh-146px))] lg:min-w-0 lg:flex-[999_1_560px] lg:rounded-[36px]"
          >
            <CardPreview
              format={format}
              label={fill(copy.preview, { format: copy.formats[formatId].name })}
              revision={`${formatId}-${themeId}`}
              className="absolute inset-x-5 inset-y-3 lg:inset-10 lg:m-auto lg:max-h-[560px] lg:max-w-[640px]"
            >
              <ShareCard format={formatId} model={model} theme={theme} />
            </CardPreview>
            <span className="absolute bottom-2.5 right-3 rounded-full bg-black/40 px-2 py-[3px] font-mono text-[11px] font-semibold text-tb-soft lg:bottom-4 lg:right-[18px] lg:px-2.5 lg:py-1 lg:text-xs">
              {exportSize(format)}
            </span>
          </section>

          {/* Phones: these blocks are placed around the preview with `order`. Wide screens: one glass panel. */}
          <div className="contents lg:flex lg:max-w-[440px] lg:min-w-0 lg:flex-[1_1_360px] lg:flex-col lg:gap-[22px] lg:rounded-[36px] lg:p-[26px] lg:tb-glass">
            {/* Nothing on the card may change while its image is being built. */}
            <div className="contents" inert={busy !== null}>
              <div className="order-1 flex flex-col gap-2.5 lg:order-none">
                <span className={cn(SECTION_LABEL, 'hidden lg:block')}>{copy.formatLabel}</span>
                <FormatTabs value={formatId} onChange={chooseFormat} panelId={previewId} idPrefix={tabPrefix} />
                <p className="hidden text-[13px] font-medium text-tb-muted lg:block">{fill(copy.exportsAt, { hint: copy.formats[formatId].hint, size: exportSize(format) })}</p>
              </div>
              <ThemePills value={themeId} onChange={chooseTheme} className="order-3 lg:order-none" />
              <IncludeOptions value={options} onChange={setOptions} hasRoute={stats.routes.top !== null} routeInFormat={format.hasRoute} className="order-4 lg:order-none" />
              <CaptionField value={caption} onChange={setEditedCaption} onCopy={() => copyToClipboard(caption, copy.toasts.captionCopied)} className="hidden lg:flex" />
            </div>

            <ShareActions
              busy={busy}
              onSave={save}
              onShare={support.share ? share : undefined}
              // Instagram and the like have no share sheet: their members get a way out to the phone's browser instead.
              onOpenInBrowser={!support.share && support.inApp ? () => openInBrowser(link, support.inApp!) : undefined}
              onCopyImage={support.copyImage ? copyCard : undefined}
              onCopyLink={() => copyToClipboard(link, copy.toasts.linkCopied)}
              className="order-5 mt-auto lg:order-none"
            />
          </div>
        </main>
      </div>

      {heldImage && <HeldImage src={heldImage} alt={fill(copy.shareTitle, { year: data.year })} onClose={closeHeldImage} />}

      {/* Source of the exported image. Clipped to nothing, but laid out at full size: html-to-image needs real boxes. */}
      <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 size-0 overflow-hidden">
        <div ref={exportRef} className="w-max">
          <ShareCard format={formatId} model={model} theme={theme} />
        </div>
      </div>
    </div>
  );
}
