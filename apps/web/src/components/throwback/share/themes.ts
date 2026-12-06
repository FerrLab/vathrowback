import type { CSSProperties } from 'react';
import type { BrandTone } from '../primitives';
import type { ShareFormatId } from './formats';

export type ShareThemeId = 'night' | 'day' | 'brz';

/**
 * Colours and gradients the cards read as CSS variables.
 * `text` becomes `--sc-text`, `glassBorder` becomes `--sc-glass-border`, and so on (see themeVars).
 */
interface ThemeCss {
  text: string;
  /** Lines next to the headline. */
  soft: string;
  /** Footer and secondary lines. */
  muted: string;
  /** Small labels above a value. */
  label: string;
  eyebrow: string;
  accent: string;
  /** Fill of the big hours figure. */
  hero: string;
  glass: string;
  glassBorder: string;
  glassShadow: string;
  /** Highlighted tile for the time on frequency. */
  atc: string;
  atcBorder: string;
  atcShadow: string;
  atcLabel: string;
  atcValue: string;
  atcSub: string;
  /** Solid pill with the archetype, and the "Top N%" badge next to it. */
  pill: string;
  pillText: string;
  badge: string;
  badgeText: string;
  stripe: string;
  iconBg: string;
  iconText: string;
  bar: string;
  barPeak: string;
  /** The boarding pass of the 4:3 card. */
  pass: string;
  passInk: string;
  passMuted: string;
  passAccent: string;
  passLine: string;
  passStub: string;
  passShadow: string;
}

export interface ShareTheme {
  id: ShareThemeId;
  /** A division theme swaps the logo and the decoration, not only the colours. */
  brand: 'recap' | 'vatbrz';
  /** The colour of the word "Recap" next to VATSIM's logo: white on a dark card, ink on a light one. */
  tone: BrandTone;
  /** Card background, one per format because each artboard lights the card differently. */
  background: Record<ShareFormatId, string>;
  css: ThemeCss;
  /** Colours used inside SVG drawings: they are set as attributes, CSS variables do not reach an exported SVG. */
  art: {
    orbit: [string, string];
    ring: string;
    routeFrom: string;
    routeTo: string;
    planeFill: string;
    planeStroke: string;
    passArc: string;
  };
}

const BLUE_TO_GREEN = 'linear-gradient(90deg, #2483C5, #29B473)';
// Tile fills are opaque, so the decoration behind a card (orbit dots, rings, the division
// pattern) never runs under its text. Each one is the design's translucent glass flattened
// onto the background it sits on.
const NIGHT_TILE = 'linear-gradient(155deg, #343D78, #1A2150)';
const BRZ_TILE = 'linear-gradient(155deg, #2A3470, #131A45)';
const DAY_TILE = 'linear-gradient(155deg, #FFFFFF, #F1F4FB)';
const NIGHT_FALL = 'linear-gradient(170deg, #2B3990 0%, #141B4D 38%, #0B1033 72%)';
const DAYLIGHT = 'radial-gradient(60% 40% at 100% 0%, rgba(36,131,197,.30), transparent 70%), radial-gradient(60% 45% at 0% 100%, rgba(41,180,115,.26), transparent 70%), #F4F6FB';
const BRZ_FALL = 'linear-gradient(175deg, #010EDB 0%, #0A1238 42%, #050A2D 70%)';

const night: ShareTheme = {
  id: 'night',
  brand: 'recap',
  tone: 'onDark',
  background: {
    story: NIGHT_FALL,
    feed: NIGHT_FALL,
    square: 'radial-gradient(circle at 50% 38%, #2B3990 0%, #141B4D 45%, #0B1033 80%)',
    landscape: 'linear-gradient(150deg, #2B3990 0%, #0B1033 75%)',
    wide: 'radial-gradient(55% 60% at 100% 0%, rgba(36,131,197,.55), transparent 70%), radial-gradient(45% 55% at 0% 100%, rgba(41,180,115,.30), transparent 70%), radial-gradient(60% 70% at 70% 100%, rgba(43,57,144,.95), transparent 70%), #0B1033',
  },
  css: {
    text: '#FFFFFF',
    soft: '#DDE3FF',
    muted: '#B9C0E6',
    label: '#8E97C9',
    eyebrow: '#8FD8B5',
    accent: '#8FD8B5',
    hero: 'linear-gradient(160deg, #4FA3DE 10%, #29B473 80%)',
    glass: NIGHT_TILE,
    glassBorder: 'rgba(255,255,255,.18)',
    glassShadow: 'inset 0 1px 0 rgba(255,255,255,.28), 0 12px 32px rgba(3,6,30,.35)',
    atc: 'linear-gradient(155deg, #1C5560, #10283F)',
    atcBorder: 'rgba(143,216,181,.45)',
    atcShadow: 'inset 0 1px 0 rgba(255,255,255,.3), 0 12px 32px rgba(3,6,30,.35)',
    atcLabel: '#8FD8B5',
    atcValue: '#FFFFFF',
    atcSub: '#DDE3FF',
    pill: '#2B3990',
    pillText: '#FFFFFF',
    badge: 'rgba(143,216,181,.2)',
    badgeText: '#8FD8B5',
    stripe: BLUE_TO_GREEN,
    iconBg: '#0B1033',
    iconText: '#DDE3FF',
    bar: '#2483C5',
    barPeak: '#29B473',
    pass: '#F4F5FA',
    passInk: '#0B1033',
    passMuted: '#4A5488',
    passAccent: '#2B3990',
    passLine: '#C5CAE3',
    passStub: 'linear-gradient(170deg, #1C6BA3, #1A7F55)',
    passShadow: '0 24px 56px rgba(0,0,0,.4)',
  },
  art: { orbit: ['#2483C5', '#29B473'], ring: '#4FA3DE', routeFrom: '#2483C5', routeTo: '#29B473', planeFill: '#0B1033', planeStroke: '#FFFFFF', passArc: '#2483C5' },
};

/** Dark text on a light card: at least 4.5:1 against the surface under it, 3:1 for the big hours figure. */
const day: ShareTheme = {
  id: 'day',
  brand: 'recap',
  tone: 'onLight',
  background: { story: DAYLIGHT, feed: DAYLIGHT, square: DAYLIGHT, landscape: DAYLIGHT, wide: DAYLIGHT },
  css: {
    text: '#0B1033',
    soft: '#4A5488',
    muted: '#4A5488',
    label: '#4A5488',
    eyebrow: '#2B3990',
    accent: '#146B44',
    hero: 'linear-gradient(160deg, #1C6BA3, #1F8F5C)',
    glass: DAY_TILE,
    glassBorder: 'rgba(43,57,144,.10)',
    glassShadow: 'inset 0 1px 0 #FFFFFF, 0 10px 28px rgba(43,57,144,.12)',
    atc: 'linear-gradient(155deg, #BFE6D7, #E0F1EC)',
    atcBorder: 'rgba(31,143,92,.35)',
    atcShadow: 'inset 0 1px 0 #FFFFFF, 0 10px 28px rgba(31,143,92,.18)',
    atcLabel: '#0F5A38',
    atcValue: '#0F5A38',
    atcSub: '#0F5A38',
    pill: '#2B3990',
    pillText: '#FFFFFF',
    badge: '#E3F5EC',
    badgeText: '#146B44',
    stripe: BLUE_TO_GREEN,
    iconBg: '#2B3990',
    iconText: '#FFFFFF',
    bar: '#2483C5',
    barPeak: '#1F8F5C',
    pass: '#FFFFFF',
    passInk: '#0B1033',
    passMuted: '#4A5488',
    passAccent: '#2B3990',
    passLine: '#C5CAE3',
    passStub: 'linear-gradient(170deg, #1C6BA3, #1A7F55)',
    passShadow: '0 24px 56px rgba(43,57,144,.22)',
  },
  art: { orbit: ['#2483C5', '#29B473'], ring: '#2483C5', routeFrom: '#2483C5', routeTo: '#1F8F5C', planeFill: '#FFFFFF', planeStroke: '#2B3990', passArc: '#2483C5' },
};

/** The Brazil division of VATSIM: electric blue, flag green and yellow. */
const brz: ShareTheme = {
  id: 'brz',
  brand: 'vatbrz',
  tone: 'onDark',
  background: {
    story: BRZ_FALL,
    feed: BRZ_FALL,
    square: 'radial-gradient(circle at 50% 38%, #010EDB 0%, #0A1238 48%, #050A2D 82%)',
    landscape: 'linear-gradient(150deg, #010EDB 0%, #050A2D 75%)',
    wide: 'linear-gradient(165deg, #010EDB 0%, #0A1238 45%, #050A2D 75%)',
  },
  css: {
    text: '#FFFFFF',
    soft: '#CFD5E3',
    muted: '#AAB4CD',
    label: '#AAB4CD',
    eyebrow: '#FEDF00',
    accent: '#0DDB6E',
    hero: 'linear-gradient(#FFFFFF, #FFFFFF)',
    glass: BRZ_TILE,
    glassBorder: 'rgba(255,255,255,.18)',
    glassShadow: 'inset 0 1px 0 rgba(255,255,255,.28), 0 12px 32px rgba(2,4,20,.35)',
    atc: 'linear-gradient(155deg, #0C544C, #0B2540)',
    atcBorder: 'rgba(13,219,110,.5)',
    atcShadow: 'inset 0 1px 0 rgba(255,255,255,.3), 0 12px 32px rgba(2,4,20,.35)',
    atcLabel: '#0DDB6E',
    atcValue: '#FFFFFF',
    atcSub: '#CFD5E3',
    pill: '#FFFFFF',
    pillText: '#050A2D',
    badge: '#FEDF00',
    badgeText: '#050A2D',
    stripe: 'linear-gradient(90deg, #0DDB6E, #FEDF00)',
    iconBg: '#050A2D',
    iconText: '#FFFFFF',
    bar: 'rgba(255,255,255,.55)',
    barPeak: '#0DDB6E',
    pass: '#F4F5FA',
    passInk: '#050A2D',
    passMuted: '#586691',
    passAccent: '#010EDB',
    passLine: '#C5CAE3',
    passStub: 'linear-gradient(170deg, #010EDB, #050A2D)',
    passShadow: '0 24px 56px rgba(2,4,20,.45)',
  },
  art: { orbit: ['#FEDF00', '#0DDB6E'], ring: '#FFFFFF', routeFrom: '#0DDB6E', routeTo: '#FEDF00', planeFill: '#050A2D', planeStroke: '#FFFFFF', passArc: '#010EDB' },
};

export const SHARE_THEMES: ShareTheme[] = [night, day, brz];

export const themeById = (id: ShareThemeId): ShareTheme => SHARE_THEMES.find((theme) => theme.id === id) ?? night;

const toKebab = (name: string): string => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** The theme as CSS variables for the card root: `--sc-bg`, `--sc-text`, `--sc-glass-border`, ... */
export function themeVars(theme: ShareTheme, format: ShareFormatId): CSSProperties {
  const vars: Record<string, string> = { '--sc-bg': theme.background[format] };
  for (const [name, value] of Object.entries(theme.css)) vars[`--sc-${toKebab(name)}`] = value;
  return vars as CSSProperties;
}
