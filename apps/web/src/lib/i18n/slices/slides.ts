import { slidesFirst } from './slidesFirst';
import { slidesSecond } from './slidesSecond';

/**
 * Texts of the eight slides. They are split in two files to keep each one readable:
 * slidesFirst (numbers, tower, fleet, airports) and slidesSecond (routes, rhythm, persona, summary).
 */
export const slides = {
  en: { ...slidesFirst.en, ...slidesSecond.en },
  pt: { ...slidesFirst.pt, ...slidesSecond.pt },
};
