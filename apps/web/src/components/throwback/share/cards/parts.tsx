import type { ReactNode } from 'react';
import type { ArchetypeKey } from '@/types/throwback';
import { cn } from '@/lib/utils';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import vatbrzLogo from '@/assets/brand/vatbrz-white.png';
import { ArrowRightIcon, BrandLockup, BrandMark } from '../../primitives';
import type { ShareCardModel } from '../cardModel';
import type { ShareFormat } from '../formats';
import { themeVars, type ShareTheme } from '../themes';
import { fitFigure, type CardTile } from './layout';

/** What every card receives: the figures to show and the colours to show them in. */
export interface ShareCardProps {
  model: ShareCardModel;
  theme: ShareTheme;
}

/*
 * Surfaces. Cards are frosted with translucent fills only: backdrop-filter is left out on
 * purpose, because browsers disagree on it when a card is turned into an image.
 */
export const GLASS = 'border border-(--sc-glass-border) [background:var(--sc-glass)] [box-shadow:var(--sc-glass-shadow)]';
export const ATC_GLASS = 'border border-(--sc-atc-border) [background:var(--sc-atc)] [box-shadow:var(--sc-atc-shadow)]';

/** Root of a card: fixed design size, theme variables, and px-only content (see layout.ts). */
export function CardFrame({ format, theme, className, children }: { format: ShareFormat; theme: ShareTheme; className?: string; children: ReactNode }) {
  return (
    <div
      className={cn('relative overflow-hidden text-left font-sans text-[16px] leading-[1.2] text-(--sc-text) [background:var(--sc-bg)]', className)}
      style={{ width: format.width, height: format.height, ...themeVars(theme, format.id) }}
    >
      {children}
    </div>
  );
}

/**
 * The Recap logo, or the division's own logo on a division theme.
 * `height` is the height of the Recap mark in px (cards are px-only, so they export the same
 * at any browser font size). `divisionClassName` is the height of the division's logo.
 */
export function CardLogo({ theme, height, divisionClassName }: { theme: ShareTheme; height: number; divisionClassName: string }) {
  if (theme.brand === 'vatbrz') return <img src={vatbrzLogo} alt="VATBRZ" className={cn('w-auto max-w-none shrink-0', divisionClassName)} />;
  return <BrandLockup tone={theme.tone} height={height} />;
}

/** Logo on the left, "VATSIM RECAP 2026" on the right. Set the eyebrow's font size on `className`. */
export function CardHeader({ theme, year, logoHeight, divisionLogo, className }: { theme: ShareTheme; year: number; logoHeight: number; divisionLogo: string; className?: string }) {
  const { t } = useTranslation();

  return (
    <div className={cn('relative flex items-center justify-between gap-[16px]', className)}>
      <CardLogo theme={theme} height={logoHeight} divisionClassName={divisionLogo} />
      <span className="whitespace-nowrap font-extrabold uppercase tracking-[.18em] text-(--sc-eyebrow)">{fill(t.share.card.eyebrow, { year })}</span>
    </div>
  );
}

/** The hours online, filled with the theme's gradient and shrunk when it would not fit in `maxWidth`. */
export function Figure({ text, size, maxWidth, tracking, className }: { text: string; size: number; maxWidth: number; tracking: number; className?: string }) {
  return (
    <span
      className={cn('whitespace-nowrap bg-clip-text font-extrabold text-transparent [-webkit-background-clip:text] [background-image:var(--sc-hero)]', className)}
      style={{ fontSize: fitFigure(text, size, maxWidth, tracking), letterSpacing: `${tracking}em` }}
    >
      {text}
    </span>
  );
}

/** Label of a tile; the time on frequency gets the tower icon and its own colour. */
export function TileLabel({ tile, iconSize = 12, className }: { tile: CardTile; iconSize?: number; className?: string }) {
  return (
    <span className={cn('flex min-w-0 items-center', tile.atc ? 'text-(--sc-atc-label)' : 'text-(--sc-label)', className)}>
      {tile.atc && <TowerIcon size={iconSize} />}
      <span className="truncate">{tile.label}</span>
    </span>
  );
}

/** "SBSP → SBRJ" in mono. The arrow is drawn, because the font subset has no arrow glyph. */
export function RouteCodes({ departure, destination, arrowSize, className }: { departure: string; destination: string; arrowSize: number; className?: string }) {
  return (
    <span className={cn('flex min-w-0 items-center font-mono font-extrabold', className)}>
      <span className="truncate">{departure}</span>
      <ArrowRightIcon size={arrowSize} strokeWidth={2.6} className="shrink-0" />
      <span className="truncate">{destination}</span>
    </span>
  );
}

/** CID on the left (when shown), site on the right. A division theme has its own logo on top, so the Recap mark goes here. */
export function CardFooter({ model, theme, className }: { model: ShareCardModel; theme: ShareTheme; className?: string }) {
  const { t } = useTranslation();

  return (
    <div className={cn('relative flex items-center justify-between gap-[16px] font-semibold text-(--sc-muted)', className)}>
      {model.cid && <span className="font-mono">{fill(t.common.cid, { cid: model.cid })}</span>}
      <span className="ml-auto flex items-center gap-[8px]">
        {theme.brand !== 'recap' && <BrandMark tone={theme.tone} decorative className="h-[22px]" />}
        {t.common.site}
      </span>
    </div>
  );
}

function CardIcon({ size, strokeWidth = 2, children }: { size: number; strokeWidth?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {children}
    </svg>
  );
}

/** Broadcast tower: marks everything about time on frequency. */
export function TowerIcon({ size = 14 }: { size?: number }) {
  return (
    <CardIcon size={size} strokeWidth={2.3}>
      <path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M16.616 13.924a5 5 0 1 0 -9.23 0" />
      <path d="M20.307 15.469a9 9 0 1 0 -16.615 0" />
      <path d="M9 21l3 -9l3 9" />
      <path d="M10 19h4" />
    </CardIcon>
  );
}

type ArchetypeSymbol = 'moon' | 'tower' | 'globe' | 'sun';

const ARCHETYPE_SYMBOLS: Partial<Record<ArchetypeKey, ArchetypeSymbol>> = {
  long_haul_night_owl: 'moon',
  night_owl: 'moon',
  tower_voice: 'tower',
  double_agent: 'tower',
  globetrotter: 'globe',
  dawn_patrol: 'sun',
};

/** A symbol for the archetype: moon, tower, globe or sun, and an aircraft for everyone else. */
export function ArchetypeIcon({ archetype, size }: { archetype: ArchetypeKey; size: number }) {
  const symbol = ARCHETYPE_SYMBOLS[archetype];

  if (symbol === 'tower') return <TowerIcon size={size} />;
  if (symbol === 'moon') {
    return (
      <CardIcon size={size}>
        <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z" />
      </CardIcon>
    );
  }
  if (symbol === 'globe') {
    return (
      <CardIcon size={size}>
        <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
        <path d="M3.6 9h16.8" />
        <path d="M3.6 15h16.8" />
        <path d="M11.5 3a17 17 0 0 0 0 18" />
        <path d="M12.5 3a17 17 0 0 1 0 18" />
      </CardIcon>
    );
  }
  if (symbol === 'sun') {
    return (
      <CardIcon size={size}>
        <path d="M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />
        <path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" />
      </CardIcon>
    );
  }
  return (
    <CardIcon size={size}>
      <path d="M16 10h4a2 2 0 0 1 0 4h-4l-4 7h-3l2 -7h-4l-2 2h-3l2 -4l-2 -4h3l2 2h4l-2 -7h3z" />
    </CardIcon>
  );
}
