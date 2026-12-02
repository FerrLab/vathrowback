import { useId, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';

/**
 * The logo. Recap is a FerrLab product, so it carries FerrLab's mark: the "F" crossed by a
 * climbing contrail. The shape is FerrLab's, unchanged; the colour is Recap's blue-to-green
 * rather than FerrLab's red, so it belongs with the rest of the palette.
 *
 * VATSIM's own logo is never shown: VATSIM is only mentioned in text.
 */

export type BrandTone =
  /** Blue-to-green F with a white contrail: on the navy screens and dark share cards. */
  | 'onDark'
  /** Darker blue-to-green F with a navy contrail: on white and paper surfaces. */
  | 'onLight'
  /** FerrLab's own red and navy, for places that show the company rather than the product. */
  | 'ferrlab';

const TONES: Record<BrandTone, { from: string; to: string; contrail: string }> = {
  onDark: { from: '#4FA3DE', to: '#29B473', contrail: '#FFFFFF' },
  onLight: { from: '#1C6BA3', to: '#1F8F5C', contrail: '#0B1033' },
  ferrlab: { from: '#FC1A02', to: '#FC1A02', contrail: '#001140' },
};

// FerrLab's mark, from the FerrLab design system (assets/logo-mark.svg, 447 by 360).
const F_SHAPES = [
  'M356.875 183.297V254.996H218.014V235.106L269.945 183.297H356.875Z',
  'M117.23 335.648L190.428 262.612V359.304H117.23V335.648Z',
  'M380.895 64.1632L379.518 65.1759L379.437 65.2569L347.558 88.6705L283.231 135.903H237.093C230.328 135.903 224.373 137.037 218.986 139.224C213.558 141.412 208.697 144.693 204.16 149.189L204.079 149.311L203.957 149.392C199.704 153.443 196.585 157.696 194.357 162.273C192.21 166.81 190.873 171.671 190.468 177.099V204.037L117.23 257.791V181.109C117.23 165.109 120.146 150.08 126.02 136.186C131.894 122.292 140.724 109.694 152.269 98.3923C163.773 87.1312 176.776 78.503 190.954 72.7509C205.172 67.0393 220.606 64.2037 237.012 64.2037H380.855L380.895 64.1632Z',
];
const CONTRAIL_SHADOW =
  'M379.559 56.7108L378.424 57.845L377.412 58.8577L372.105 64.1643L347.517 88.6715L259.007 176.979L252.688 183.298L218.013 217.851L215.907 219.957L100.216 335.405H0L117.23 249.326V241.508L188.362 189.293L190.427 187.754V195.612L271.727 135.904H261.033L269.62 129.584L358.778 64.1643H369.432L379.559 56.7108Z';
const CONTRAIL_SHAPES = [
  'M411.398 33.3792L380.531 64.1651L379.478 65.1778L379.437 65.2183L261.073 183.299L218.013 226.237L108.642 335.406H0L117.23 249.327L190.427 195.613L271.727 135.905L369.432 64.1651L379.559 56.7117L411.398 33.3792Z',
  'M446.721 0.0404053L415.53 29.6517L418.325 80.7321C419.823 88.7931 419.54 94.9503 419.418 96.7732C428.533 64.4884 437.606 32.2847 446.68 0.0404053H446.721Z',
  'M446.72 0L349.258 24.7908C350.919 24.7098 355.821 24.6693 362.423 25.763L415.529 29.6923L446.72 0.0405079C446.72 0.0405079 446.72 0.0405079 446.72 0Z',
];

interface BrandMarkProps {
  /** Size it by height (`h-8 w-auto`): the mark is wider than tall. */
  className?: string;
  tone?: BrandTone;
  /** Hide it from screen readers when the name is written next to it. */
  decorative?: boolean;
  style?: CSSProperties;
}

export function BrandMark({ className, tone = 'onDark', decorative = false, style }: BrandMarkProps) {
  const { t } = useTranslation();
  const gradientId = useId();
  const colours = TONES[tone];

  return (
    <svg
      viewBox="0 0 447 360"
      className={cn('h-[30px] w-auto shrink-0', className)}
      style={style}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : t.common.brand}
      aria-hidden={decorative ? true : undefined}
    >
      <defs>
        <linearGradient id={gradientId} x1="420" y1="30" x2="110" y2="350" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={colours.from} />
          <stop offset="1" stopColor={colours.to} />
        </linearGradient>
      </defs>
      {F_SHAPES.map((shape) => (
        <path key={shape} d={shape} fill={`url(#${gradientId})`} />
      ))}
      <path d={CONTRAIL_SHADOW} fill="#000" opacity={0.15} />
      {CONTRAIL_SHAPES.map((shape) => (
        <path key={shape} d={shape} fill={colours.contrail} />
      ))}
    </svg>
  );
}

const LOCKUP_SIZES = {
  sm: { mark: 'h-5', word: 'text-[17px]', gap: 'gap-1.5' },
  md: { mark: 'h-7', word: 'text-2xl', gap: 'gap-2' },
  lg: { mark: 'h-10', word: 'text-[34px]', gap: 'gap-2.5' },
};

interface BrandLockupProps {
  className?: string;
  tone?: BrandTone;
  size?: keyof typeof LOCKUP_SIZES;
  /**
   * Height of the mark in px, instead of `size`. The word and the gap follow it.
   * For the share cards, which are drawn in px so they export the same everywhere.
   */
  height?: number;
}

/** The mark followed by the word "Recap": the logo wherever there is room for the name. */
export function BrandLockup({ className, tone = 'onDark', size = 'md', height }: BrandLockupProps) {
  const { t } = useTranslation();
  const sizes = LOCKUP_SIZES[size];
  const colour = tone === 'onDark' ? 'text-white' : 'text-tb-ink';

  if (height !== undefined) {
    return (
      <span className={cn('inline-flex shrink-0 items-center', colour, className)} style={{ gap: Math.round(height * 0.24) }}>
        <BrandMark tone={tone} decorative className="h-auto w-auto" style={{ height }} />
        <span className="font-extrabold leading-none tracking-[-0.03em]" style={{ fontSize: Math.round(height * 0.82) }}>
          {t.common.brand}
        </span>
      </span>
    );
  }

  return (
    <span className={cn('inline-flex shrink-0 items-center', sizes.gap, colour, className)}>
      <BrandMark tone={tone} decorative className={cn(sizes.mark, 'w-auto')} />
      <span className={cn('font-extrabold leading-none tracking-[-0.03em]', sizes.word)}>{t.common.brand}</span>
    </span>
  );
}
