import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';
import vatsimMark from '@/assets/brand/vatsim-mark.png';
import vatsimWordmark from '@/assets/brand/vatsim-wordmark.png';

/**
 * The logo. Recap carries VATSIM's own logo, in its two forms:
 *
 * - the mark: the "V" under an aircraft, inside a ring. Square, for small places.
 * - the wordmark: "VATSIM" with its orbit of dots. Three times as wide, for places with room.
 *
 * Both are VATSIM's images (assets/brand), shown as they are: never redrawn or recoloured.
 * The mark brings its own white disc and the wordmark reads on navy and on white, so the same
 * two files serve every surface.
 */

const LOGOS = {
  mark: { src: vatsimMark, width: 400, height: 400 },
  wordmark: { src: vatsimWordmark, width: 900, height: 304 },
};

export type BrandLogo = keyof typeof LOGOS;

/** The colour of the word "Recap" next to the logo: white on the navy screens, ink on white and paper. */
export type BrandTone = 'onDark' | 'onLight';

interface LogoImageProps {
  logo: BrandLogo;
  /** Size it by height (`h-8`): the width follows. */
  className?: string;
  /** Hide it from screen readers. */
  decorative?: boolean;
  style?: CSSProperties;
}

function LogoImage({ logo, className, decorative = false, style }: LogoImageProps) {
  const { t } = useTranslation();
  const { src, width, height } = LOGOS[logo];

  return (
    <img
      src={src}
      alt={decorative ? '' : t.common.vatsim}
      // The file's own size: it reserves the right width before the image has loaded.
      width={width}
      height={height}
      draggable={false}
      className={cn('w-auto max-w-none shrink-0', className)}
      style={style}
    />
  );
}

type BrandMarkProps = Omit<LogoImageProps, 'logo'>;

/** VATSIM's mark alone: where there is no room for a name, or the name is written elsewhere. */
export function BrandMark({ className, ...props }: BrandMarkProps) {
  return <LogoImage logo="mark" className={cn('h-[30px]', className)} {...props} />;
}

const LOCKUP_SIZES = {
  sm: { logo: 'h-5', word: 'text-[17px]', gap: 'gap-1.5' },
  md: { logo: 'h-7', word: 'text-2xl', gap: 'gap-2' },
  lg: { logo: 'h-10', word: 'text-[34px]', gap: 'gap-2.5' },
};

interface BrandLockupProps {
  className?: string;
  tone?: BrandTone;
  /**
   * Which of VATSIM's logos comes before the word. `wordmark` reads "VATSIM Recap" in full,
   * and is about 60 px wider at the `md` size: use it where the lockup has a row to itself.
   * The letters of the wordmark fill 58% of its height, which is the cap height of the word
   * at these sizes, so "VATSIM" and "Recap" stand at the same height.
   */
  logo?: BrandLogo;
  size?: keyof typeof LOCKUP_SIZES;
  /**
   * Height of the logo in px, instead of `size`. The word and the gap follow it.
   * For the share cards, which are drawn in px so they export the same everywhere.
   */
  height?: number;
}

/** VATSIM's logo followed by the word "Recap": the product's name wherever there is room for it. */
export function BrandLockup({ className, tone = 'onDark', logo = 'mark', size = 'md', height }: BrandLockupProps) {
  const { t } = useTranslation();
  const sizes = LOCKUP_SIZES[size];
  const colour = tone === 'onDark' ? 'text-white' : 'text-tb-ink';

  if (height !== undefined) {
    return (
      <span className={cn('inline-flex shrink-0 items-center', colour, className)} style={{ gap: Math.round(height * 0.24) }}>
        <LogoImage logo={logo} style={{ height }} />
        <span className="font-extrabold leading-none tracking-[-0.03em]" style={{ fontSize: Math.round(height * 0.82) }}>
          {t.common.brand}
        </span>
      </span>
    );
  }

  return (
    <span className={cn('inline-flex shrink-0 items-center', sizes.gap, colour, className)}>
      <LogoImage logo={logo} className={sizes.logo} />
      <span className={cn('font-extrabold leading-none tracking-[-0.03em]', sizes.word)}>{t.common.brand}</span>
    </span>
  );
}
