import type { ComponentType } from 'react';
import type { ShareFormatId } from './formats';
import { FeedCard } from './cards/FeedCard';
import { LandscapeCard } from './cards/LandscapeCard';
import { SquareCard } from './cards/SquareCard';
import { StoryCard } from './cards/StoryCard';
import { WideCard } from './cards/WideCard';
import type { ShareCardProps } from './cards/parts';

const CARDS: Record<ShareFormatId, ComponentType<ShareCardProps>> = {
  story: StoryCard,
  feed: FeedCard,
  square: SquareCard,
  landscape: LandscapeCard,
  wide: WideCard,
};

/**
 * One share card at its design size (see formats.ts). The studio renders it twice:
 * scaled down as the preview, and unscaled off screen as the source of the exported image.
 */
export function ShareCard({ format, ...props }: ShareCardProps & { format: ShareFormatId }) {
  const Card = CARDS[format];
  return <Card {...props} />;
}
