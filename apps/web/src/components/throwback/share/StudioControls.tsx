import { useId } from 'react';
import { cn } from '@/lib/utils';
import { CONTACT_EMAIL } from '@/lib/contact';
import { useTranslation } from '@/lib/i18n';
import { Interpolate } from '../RichText';
import type { ShareOptions } from './cardModel';
import { SHARE_THEMES, type ShareThemeId } from './themes';

/** Heading of a group of controls in the side panel. */
export const SECTION_LABEL = 'tb-eyebrow text-tb-subtle';

interface ThemePillsProps {
  value: ShareThemeId;
  onChange: (theme: ShareThemeId) => void;
  className?: string;
}

/**
 * Night, Daylight, VATBRZ, and under them how a division asks for a theme of its own.
 * On phones the label sits on the same line as the pills.
 */
export function ThemePills({ value, onChange, className }: ThemePillsProps) {
  const { t } = useTranslation();
  const labelId = useId();
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.share.themeRequestSubject)}`;

  return (
    <div className={cn('flex flex-col gap-1.5 lg:gap-2.5', className)}>
      <div role="group" aria-labelledby={labelId} className="flex items-center gap-2.5 lg:flex-col lg:items-stretch">
        <span id={labelId} className="w-[52px] shrink-0 text-[13px] font-semibold text-tb-muted lg:w-auto lg:text-xs lg:font-bold lg:uppercase lg:tracking-[.14em] lg:text-tb-subtle">
          {t.share.themeLabel}
        </span>
        <div className="flex min-w-0 flex-wrap gap-2">
          {SHARE_THEMES.map((theme) => {
            const pressed = theme.id === value;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => onChange(theme.id)}
                className={cn(
                  'h-9 cursor-pointer rounded-full border-[1.5px] px-3.5 text-[13px] font-semibold transition-colors lg:h-11 lg:px-[18px] lg:text-sm',
                  pressed ? 'border-white bg-white text-tb-navy' : 'border-white/24 text-white hover:bg-white/12 lg:bg-white/8 lg:hover:bg-white/16',
                )}
              >
                {t.share.themes[theme.id]}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs leading-snug text-tb-subtle lg:text-[13px]">
        <Interpolate
          text={t.share.themeRequest}
          values={{
            email: (
              <a href={mailto} className="rounded-sm font-semibold text-tb-sky underline-offset-2 hover:text-white hover:underline">
                {CONTACT_EMAIL}
              </a>
            ),
          }}
        />
      </p>
    </div>
  );
}

interface IncludeOptionsProps {
  value: ShareOptions;
  onChange: (options: ShareOptions) => void;
  /** False when the member has no top route: the checkbox is left out. */
  hasRoute: boolean;
  /** False when the chosen format has no place for the route: the checkbox is disabled. */
  routeInFormat: boolean;
  className?: string;
}

/** What to show on the card: CID, archetype, top route. */
export function IncludeOptions({ value, onChange, hasRoute, routeInFormat, className }: IncludeOptionsProps) {
  const { t } = useTranslation();
  const copy = t.share;
  const labelId = useId();
  const item = 'flex min-h-8 cursor-pointer items-center gap-1.5 lg:min-h-9 lg:gap-2';
  const box = 'size-[18px] shrink-0 cursor-pointer accent-tb-green disabled:cursor-not-allowed';

  return (
    <div role="group" aria-labelledby={labelId} className={cn('flex flex-col lg:gap-2', className)}>
      <span id={labelId} className={cn(SECTION_LABEL, 'sr-only lg:not-sr-only')}>
        {copy.includeLabel}
      </span>
      <div className="flex flex-wrap items-center gap-x-3.5 text-[13px] font-medium text-tb-muted lg:gap-x-4 lg:text-sm lg:text-tb-soft">
        <label className={item}>
          <input type="checkbox" className={box} checked={value.showCid} onChange={(event) => onChange({ ...value, showCid: event.target.checked })} />
          {copy.include.cid}
        </label>
        <label className={item}>
          <input type="checkbox" className={box} checked={value.showArchetype} onChange={(event) => onChange({ ...value, showArchetype: event.target.checked })} />
          {copy.include.archetype}
        </label>
        {hasRoute && (
          <label className={cn(item, !routeInFormat && 'cursor-not-allowed opacity-50')} title={routeInFormat ? undefined : copy.routeNotInFormat}>
            <input type="checkbox" className={box} disabled={!routeInFormat} checked={value.showRoute} onChange={(event) => onChange({ ...value, showRoute: event.target.checked })} />
            {copy.include.route}
          </label>
        )}
      </div>
    </div>
  );
}

interface CaptionFieldProps {
  value: string;
  onChange: (caption: string) => void;
  onCopy: () => void;
  className?: string;
}

/** The text that travels with the image: editable, and one tap to copy. */
export function CaptionField({ value, onChange, onCopy, className }: CaptionFieldProps) {
  const { t } = useTranslation();
  const fieldId = useId();

  return (
    <div className={cn('flex-col gap-2', className)}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={fieldId} className={SECTION_LABEL}>
          {t.share.captionLabel}
        </label>
        <button type="button" onClick={onCopy} className="-my-1 cursor-pointer rounded-full px-2.5 py-1 text-[13px] font-semibold text-tb-mint transition-colors hover:bg-white/10 hover:text-white">
          {t.share.copyCaption}
        </button>
      </div>
      <textarea
        id={fieldId}
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="resize-none rounded-[18px] border border-white/18 bg-white/8 px-3.5 py-3 text-sm leading-normal text-white shadow-[inset_0_1px_0_rgba(255,255,255,.18)] placeholder:text-tb-subtle"
      />
    </div>
  );
}
