import { getFontEmbedCSS, toBlob } from 'html-to-image';
import { EXPORT_SCALE, type ShareFormat, type ShareFormatId } from './formats';

/**
 * Turning a card into a PNG, and handing that PNG to the member: download, share sheet, clipboard.
 * Fonts and images are served by the app itself, so nothing here crosses origins.
 */

/** "vatsim-recap-2026-1428735-story.png". The CID is left out of the name when the member hides it on the card. */
export function imageFileName(year: number, cid: string | null, format: ShareFormatId): string {
  return ['vatsim-recap', year, cid, format].filter(Boolean).join('-') + '.png';
}

// The @font-face rules with the font files inlined: slow to build, identical for every card.
let fontCss: Promise<string> | null = null;

function embeddedFonts(node: HTMLElement): Promise<string> {
  fontCss ??= getFontEmbedCSS(node).catch((error) => {
    fontCss = null;
    throw error;
  });
  return fontCss;
}

/** Load and inline the fonts ahead of the first export, so the first tap on "Save" is quick. */
export function prepareExport(node: HTMLElement): void {
  document.fonts.ready.then(() => embeddedFonts(node)).catch(() => undefined);
}

/** Safari and every browser on iOS. Chrome, Edge and Android browsers also say "AppleWebKit", hence the second test. */
const isWebKit = (): boolean => /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent);

let warmedUp = false;

/**
 * Render `node` (a card at its design size, not scaled) as a PNG at twice that size.
 * Throws when the browser cannot produce the image.
 */
export async function renderCardImage(node: HTMLElement, format: ShareFormat): Promise<Blob> {
  await document.fonts.ready;
  const fontEmbedCSS = await embeddedFonts(node).catch(() => '');
  // Without the prepared CSS the library gathers the fonts by itself.
  const options = { width: format.width, height: format.height, pixelRatio: EXPORT_SCALE, fontEmbedCSS: fontEmbedCSS || undefined };

  // WebKit paints the first passes before the inlined images and fonts are decoded: draw, discard, draw again.
  const passes = isWebKit() ? (warmedUp ? 2 : 3) : 1;
  let image: Blob | null = null;
  for (let pass = 0; pass < passes; pass++) image = await toBlob(node, options);
  warmedUp = true;

  if (!image) throw new Error('The browser returned an empty image');
  return image;
}

export function downloadImage(image: Blob, fileName: string): void {
  const url = URL.createObjectURL(image);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** True when the share sheet of this device accepts image files. */
export function canShareImages(): boolean {
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
  try {
    return navigator.canShare({ files: [new File([], 'card.png', { type: 'image/png' })] });
  } catch {
    return false;
  }
}

/** True when images can be written to the clipboard. */
export function canCopyImages(): boolean {
  return typeof ClipboardItem !== 'undefined' && typeof navigator.clipboard?.write === 'function';
}

const errorName = (error: unknown): string => (error instanceof Error ? error.name : '');

/**
 * Open the share sheet with the image and the caption.
 * "dismissed": the member closed the sheet. "blocked": the browser refused, which happens when
 * the tap that asked for it is no longer fresh (the image took too long to build).
 */
export async function shareImage(image: Blob, fileName: string, text: string, title: string): Promise<'shared' | 'dismissed' | 'blocked'> {
  const files = [new File([image], fileName, { type: 'image/png' })];
  const withCaption: ShareData = { files, text, title };

  try {
    await navigator.share(navigator.canShare(withCaption) ? withCaption : { files });
    return 'shared';
  } catch (error) {
    if (errorName(error) === 'AbortError') return 'dismissed';
    if (errorName(error) === 'NotAllowedError') return 'blocked';
    throw error;
  }
}

/** Put the image on the clipboard. Takes the image while it is still being built: see below. */
export async function copyImage(image: Promise<Blob>): Promise<void> {
  try {
    // Safari only allows the write during the tap itself, so it gets the pending image.
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': image })]);
  } catch {
    // Browsers that want the finished image, or a first attempt that failed: once more with the blob.
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': await image })]);
  }
}

export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Pages served without HTTPS have no clipboard API.
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  if (!copied) throw new Error('The browser refused to copy');
}
