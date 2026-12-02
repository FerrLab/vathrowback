import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';
import { SHARE_FORMATS, type ShareFormatId } from './formats';

interface FormatTabsProps {
  value: ShareFormatId;
  onChange: (format: ShareFormatId) => void;
  /** Id of the element that shows the chosen format (the preview). */
  panelId: string;
  /** Prefix of the tab ids: the tab of a format is `${idPrefix}-${format}`. */
  idPrefix: string;
  className?: string;
}

/** The five formats as a segmented control. Left and right arrows move between them, Home and End jump to the ends. */
export function FormatTabs({ value, onChange, panelId, idPrefix, className }: FormatTabsProps) {
  const { t } = useTranslation();
  const copy = t.share;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = SHARE_FORMATS.findIndex((format) => format.id === value);
    const last = SHARE_FORMATS.length - 1;
    let next: number;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = current === last ? 0 : current + 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = current === 0 ? last : current - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    else return;

    event.preventDefault();
    onChange(SHARE_FORMATS[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={copy.formatLabel} onKeyDown={onKeyDown} className={cn('tb-chip flex gap-0.5 rounded-full p-[3px]', className)}>
      {SHARE_FORMATS.map((format, index) => {
        const selected = format.id === value;
        const name = copy.formats[format.id].name;

        return (
          <button
            key={format.id}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-${format.id}`}
            aria-selected={selected}
            aria-controls={panelId}
            aria-label={`${format.ratio} ${name}`}
            title={name}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(format.id)}
            className={cn(
              'h-9 min-w-0 flex-1 cursor-pointer rounded-full px-1 font-mono text-[13px] transition-colors lg:h-10 lg:text-sm',
              selected ? 'bg-white font-bold text-tb-navy' : 'font-semibold text-tb-muted hover:text-white',
            )}
          >
            {format.ratio}
          </button>
        );
      })}
    </div>
  );
}
