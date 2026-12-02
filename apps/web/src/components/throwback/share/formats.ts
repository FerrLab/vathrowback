export type ShareFormatId = 'story' | 'feed' | 'square' | 'landscape' | 'wide';

export interface ShareFormat {
  id: ShareFormatId;
  /** Aspect ratio, shown on the format tab. */
  ratio: string;
  /** Size the card is built at, in CSS pixels: half of the exported image. */
  width: number;
  height: number;
  /** Whether the card has a place for the most flown route. */
  hasRoute: boolean;
}

/** Cards are exported at twice their design size: a 540 x 960 story becomes 1080 x 1920. */
export const EXPORT_SCALE = 2;

export const SHARE_FORMATS: ShareFormat[] = [
  { id: 'story', ratio: '9:16', width: 540, height: 960, hasRoute: true },
  { id: 'feed', ratio: '4:5', width: 540, height: 675, hasRoute: true },
  { id: 'square', ratio: '1:1', width: 540, height: 540, hasRoute: false },
  { id: 'landscape', ratio: '4:3', width: 720, height: 540, hasRoute: true },
  { id: 'wide', ratio: '16:9', width: 800, height: 450, hasRoute: false },
];

export const formatById = (id: ShareFormatId): ShareFormat => SHARE_FORMATS.find((format) => format.id === id) ?? SHARE_FORMATS[0];

/** "1080 × 1920": the size of the exported image. */
export const exportSize = (format: ShareFormat): string => `${format.width * EXPORT_SCALE} × ${format.height * EXPORT_SCALE}`;
