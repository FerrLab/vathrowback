import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode, type SVGProps } from 'react';
import { cn } from '@/lib/utils';
import { useTranslation, type Language } from '@/lib/i18n';

/**
 * Building blocks shared by every Recap screen.
 * Surfaces come from the CSS utilities in index.css: tb-screen, tb-glass, tb-glass-indigo,
 * tb-glass-accent, tb-chip, tb-gradient, tb-text-gradient, tb-eyebrow.
 */

// The logo lives in Brand.tsx; it is re-exported here with the other shared pieces.
export { BrandLockup, BrandMark, type BrandTone } from './Brand';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 20, children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

/** The aircraft used across the design (boarding pass, holding pattern, buttons). Points right. */
export const PlaneIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M16 10h4a2 2 0 0 1 0 4h-4l-4 7h-3l2 -7h-4l-2 2h-3l2 -4l-2 -4h3l2 2h4l-2 -7h3z" />
  </Icon>
);

export const ArrowRightIcon = (props: IconProps) => (
  <Icon strokeWidth={2.2} {...props}>
    <path d="M5 12l14 0" />
    <path d="M13 18l6 -6" />
    <path d="M13 6l6 6" />
  </Icon>
);

export const ArrowUpIcon = (props: IconProps) => (
  <Icon strokeWidth={2.4} {...props}>
    <path d="M12 5l0 14" />
    <path d="M18 11l-6 -6" />
    <path d="M6 11l6 -6" />
  </Icon>
);

export const ChevronLeftIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M15 6l-6 6l6 6" />
  </Icon>
);

export const ChevronRightIcon = (props: IconProps) => (
  <Icon strokeWidth={2.2} {...props}>
    <path d="M9 6l6 6l-6 6" />
  </Icon>
);

export const CheckIcon = (props: IconProps) => (
  <Icon strokeWidth={2.6} {...props}>
    <path d="M5 12l5 5l10 -10" />
  </Icon>
);

/** A caution triangle, for a warning. */
export const CautionIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 4l9 15.5h-18z" />
    <path d="M12 10v4.5" />
    <path d="M12 17.2v.01" />
  </Icon>
);

export const CloseIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </Icon>
);

export const SoundOnIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M15 8a5 5 0 0 1 0 8" />
    <path d="M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5" />
  </Icon>
);

export const SoundOffIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5" />
    <path d="M16 10l4 4m0 -4l-4 4" />
  </Icon>
);

export const ShareIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M3 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
    <path d="M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
    <path d="M15 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
    <path d="M8.7 10.7l6.6 -3.4" />
    <path d="M8.7 13.3l6.6 3.4" />
  </Icon>
);

export const DownloadIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
    <path d="M7 11l5 5l5 -5" />
    <path d="M12 4l0 12" />
  </Icon>
);

/** A camera in a rounded square: the link to an Instagram profile. */
export const InstagramIcon = (props: IconProps) => (
  <Icon {...props}>
    <rect x="4" y="4" width="16" height="16" rx="4.5" />
    <circle cx="12" cy="12" r="3.5" />
    <path d="M16.5 7.5v.01" />
  </Icon>
);

type PillVariant = 'accent' | 'secondary' | 'ghost';
type PillSize = 'sm' | 'md' | 'lg';

const PILL_VARIANTS: Record<PillVariant, string> = {
  // Green call to action: one per screen.
  accent: 'bg-tb-green text-tb-navy shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_8px_24px_rgba(41,180,115,.35)] hover:bg-[#239B63]',
  secondary: 'tb-chip text-white hover:bg-white/20',
  ghost: 'bg-transparent text-white hover:bg-white/10',
};

const PILL_SIZES: Record<PillSize, string> = {
  sm: 'h-9 gap-1.5 px-3 text-[13px]',
  md: 'h-11 gap-2 px-5 text-[15px]',
  lg: 'h-[54px] gap-2.5 px-6 text-lg',
};

interface PillStyle {
  variant?: PillVariant;
  size?: PillSize;
  fullWidth?: boolean;
}

/** The look shared by PillButton and PillLink. */
const pillClass = ({ variant = 'accent', size = 'md', fullWidth }: PillStyle, className?: string) =>
  cn(
    'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
    PILL_VARIANTS[variant],
    PILL_SIZES[size],
    fullWidth && 'w-full',
    className,
  );

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, PillStyle {}

/** Pill-shaped button from the design system. Put an icon before or after the label as a child. */
export const PillButton = forwardRef<HTMLButtonElement, PillButtonProps>(({ variant = 'accent', size = 'md', fullWidth, className, type = 'button', ...props }, ref) => (
  <button ref={ref} type={type} className={pillClass({ variant, size, fullWidth }, className)} {...props} />
));
PillButton.displayName = 'PillButton';

interface PillLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, PillStyle {
  href: string;
}

/** A link that looks like PillButton, for a call to action that leaves the page. Opens a new tab. */
export function PillLink({ variant, size, fullWidth, className, ...props }: PillLinkProps) {
  return <a target="_blank" rel="noopener noreferrer" className={pillClass({ variant, size, fullWidth }, className)} {...props} />;
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: the button has no visible text. */
  label: string;
  /** "plain" is a bare 44px target, "glass" and "accent" are the 54px round navigation buttons. */
  variant?: 'plain' | 'glass' | 'accent';
}

export function IconButton({ label, variant = 'plain', className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'flex shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40',
        variant === 'plain' && 'size-11 hover:bg-white/10',
        variant === 'glass' && 'tb-chip size-[54px] hover:bg-white/20',
        variant === 'accent' && 'size-[54px] border border-tb-green bg-tb-green text-tb-navy shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_8px_24px_rgba(41,180,115,.35)] hover:bg-[#239B63]',
        className,
      )}
      {...props}
    />
  );
}

/** EN / PT switch shown on the landing page. */
export function LanguageToggle({ className }: { className?: string }) {
  const { language, setLanguage, t } = useTranslation();
  const languages: Language[] = ['en', 'pt'];

  return (
    <div role="group" aria-label={t.common.language} className={cn('tb-chip flex gap-0.5 rounded-full p-[3px]', className)}>
      {languages.map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={language === code}
          onClick={() => setLanguage(code)}
          className={cn(
            'h-9 min-w-11 cursor-pointer rounded-full px-3 text-[13px] transition-colors',
            language === code ? 'bg-white font-bold text-tb-navy' : 'font-semibold text-tb-muted hover:text-white',
          )}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/** Story-style progress: done segments are white, the current one has the logo gradient. */
export function ProgressSegments({ total, current, className }: { total: number; current: number; className?: string }) {
  return (
    <div className={cn('grid gap-1', className)} style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={cn('h-1 rounded-full', index < current ? 'bg-white' : index === current ? 'tb-gradient' : 'bg-white/20')} />
      ))}
    </div>
  );
}

/** The dotted radar-blip orbit from the VATSIM logo, used as a background motif. */
export function OrbitRings({ size = 620, className }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 620 620" className={cn('pointer-events-none absolute animate-tb-orbit', className)}>
      <defs>
        <linearGradient id="tb-orbit-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2483C5" />
          <stop offset="1" stopColor="#29B473" />
        </linearGradient>
      </defs>
      <circle cx="310" cy="310" r="290" fill="none" stroke="url(#tb-orbit-gradient)" strokeWidth="7" strokeLinecap="round" strokeDasharray="0 22" opacity="0.55" />
      <circle cx="310" cy="310" r="220" fill="none" stroke="#2B3990" strokeWidth="1.5" opacity="0.8" />
      <circle cx="310" cy="310" r="150" fill="none" stroke="#2B3990" strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
}

/**
 * Layout of a slide's content. On phones the lead (headline) sits above the details;
 * on wide screens they sit side by side, as in the desktop replay design.
 */
export function SlideBody({ lead, children, className }: { lead: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-3.5 lg:flex-row lg:items-center lg:gap-12', className)}>
      {/* min-w-0 lets long names truncate instead of stretching a column. */}
      <div className="flex min-w-0 animate-tb-rise flex-col gap-1.5 lg:flex-[1_1_0] lg:gap-3">{lead}</div>
      <div className="flex min-w-0 animate-tb-rise flex-col gap-2.5 [animation-delay:120ms] lg:flex-[1.15_1_0] lg:gap-4">{children}</div>
    </div>
  );
}

/** Small statistic tile: label, big mono value, one line of context. */
export function StatTile({ label, value, note, className }: { label: string; value: ReactNode; note?: ReactNode; className?: string }) {
  return (
    <div className={cn('tb-glass flex flex-col gap-0.5 rounded-3xl p-3.5 lg:rounded-[28px] lg:p-[22px]', className)}>
      <span className="text-xs font-semibold uppercase text-tb-subtle lg:text-[13px]">{label}</span>
      <span className="font-mono text-[30px] font-bold leading-[1.1] text-white lg:text-[44px]">{value}</span>
      {note && <span className="text-xs font-medium text-tb-muted lg:text-sm">{note}</span>}
    </div>
  );
}
