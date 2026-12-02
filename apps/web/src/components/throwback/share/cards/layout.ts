/**
 * Layout helpers for the share cards.
 *
 * Cards have a fixed size and are exported as images, so nothing may depend on the
 * browser's font size: every length inside a card is in px, never rem.
 */

/** One figure of a card: a label, a value and, for the time on frequency, the home callsign. */
export interface CardTile {
  id: string;
  label: string;
  value: string;
  /** Drawn with the green "on frequency" surface. */
  atc?: boolean;
  /** Callsign shown next to the hours. */
  detail?: string;
  /** Grid columns taken. Defaults to 1. */
  span?: number;
}

/** Tailwind classes for a tile's span (complete strings, so the compiler finds them). */
export const SPAN_CLASS: Record<number, string> = { 1: '', 2: 'col-span-2', 3: 'col-span-3', 4: 'col-span-4' };

/** Stretch the last tile so the final row of a `columns` wide grid has no hole. */
export function completeRows(tiles: CardTile[], columns: number): CardTile[] {
  const used = tiles.reduce((sum, tile) => sum + (tile.span ?? 1), 0) % columns;
  if (tiles.length === 0 || used === 0) return tiles;

  const last = tiles[tiles.length - 1];
  return [...tiles.slice(0, -1), { ...last, span: (last.span ?? 1) + columns - used }];
}

/** `grid-template-columns` for a row that shares its width between `count` tiles. */
export const equalColumns = (count: number): string => `repeat(${Math.max(1, count)}, minmax(0, 1fr))`;

// Advance widths of Ubuntu Sans ExtraBold, in em. Digits are tabular; the letters are those of "h" and "min".
const DIGIT_EM = 0.564;
const LETTER_EM: Record<string, number> = { h: 0.589, m: 0.862, i: 0.289, n: 0.589 };

/**
 * Font size for the hours figure: `base`, or smaller when "8784h" would not fit in `maxWidth`.
 * `tracking` is the letter spacing in em (negative on the big figures).
 */
export function fitFigure(text: string, base: number, maxWidth: number, tracking: number): number {
  let em = 0;
  for (const character of text) em += (LETTER_EM[character] ?? DIGIT_EM) + tracking;
  return em > 0 ? Math.min(base, Math.floor(maxWidth / em)) : base;
}

/** Bar heights in percent of the tallest month, with a stub left for empty months. */
export function barHeights(values: number[]): { height: number; peak: boolean }[] {
  const max = Math.max(...values, 1);
  const peak = values.indexOf(Math.max(...values));
  return values.map((value, index) => ({ height: Math.max(4, Math.round((value / max) * 100)), peak: index === peak }));
}
