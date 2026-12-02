import { useId, type FormEvent } from 'react';
import { cn } from '@/lib/utils';
import { DEMO_CID } from '@/lib/demo';
import { THROWBACK_YEAR } from '@/lib/edition';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { ArrowRightIcon, PillButton, PlaneIcon } from '../primitives';

/** A VATSIM CID has up to seven digits. */
const CID_MAX_LENGTH = 7;

interface CidFormProps {
  /** "pass" is the boarding pass card of the phone layout, "inline" the field and button of the desktop hero. */
  variant: 'pass' | 'inline';
  cid: string;
  /** Called with digits only, never more than CID_MAX_LENGTH. */
  onChange: (cid: string) => void;
  onSubmit: () => void;
  /** Already translated, or null. */
  error: string | null;
  className?: string;
}

/** The CID field and its submit button. The value lives in the parent, so both layouts share it. */
export function CidForm({ variant, cid, onChange, onSubmit, error, className }: CidFormProps) {
  const { t } = useTranslation();
  const copy = t.entry.landing;
  const id = useId();
  const noteId = `${id}-note`;
  const yy = String(THROWBACK_YEAR % 100).padStart(2, '0');
  const submitLabel = fill(copy.submit, { year: THROWBACK_YEAR });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  const label = (
    <label htmlFor={id} className="text-sm font-semibold">
      {copy.cidLabel}
    </label>
  );

  // No maxLength: it would cut a pasted "CID 1428735" before the digits are picked out.
  const field = (
    <input
      id={id}
      name="cid"
      value={cid}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, CID_MAX_LENGTH))}
      inputMode="numeric"
      pattern="[0-9]*"
      enterKeyHint="go"
      placeholder={DEMO_CID}
      aria-invalid={error ? true : undefined}
      aria-describedby={error || variant === 'pass' ? noteId : undefined}
      className={cn(
        'h-11 w-full min-w-0 rounded-xl border-[1.5px] px-3.5 font-mono text-base font-semibold transition-colors',
        variant === 'pass' ? 'bg-white text-tb-ink placeholder:text-tb-ink-subtle/55' : 'flex-[1_1_240px] bg-white/10 text-white placeholder:text-tb-subtle/70',
        error
          ? 'border-tb-danger'
          : variant === 'pass'
            ? 'border-tb-ink-subtle/45 hover:border-tb-ink-subtle focus-visible:border-tb-blue'
            : 'border-white/24 hover:border-white/40 focus-visible:border-tb-green',
      )}
    />
  );

  if (variant === 'inline') {
    return (
      <form noValidate onSubmit={submit} className={cn('flex max-w-[540px] flex-col gap-1.5', className)}>
        {label}
        <div className="flex flex-wrap gap-3">
          {field}
          <PillButton type="submit">
            {submitLabel}
            <ArrowRightIcon size={18} />
          </PillButton>
        </div>
        {error && (
          <p id={noteId} role="alert" className="text-sm font-medium text-tb-danger">
            {error}
          </p>
        )}
      </form>
    );
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className={cn('relative flex flex-col overflow-hidden rounded-[32px] bg-white/90 text-tb-ink shadow-[inset_0_1px_0_#fff,0_24px_56px_rgba(0,0,0,.35)] backdrop-blur-[30px] backdrop-saturate-[1.8]', className)}
    >
      <div aria-hidden="true" className="tb-gradient h-1.5" />
      <div className="flex flex-col gap-3.5 px-[18px] pb-3.5 pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[.14em] text-tb-indigo">{copy.passTitle}</span>
          <span className="shrink-0 font-mono text-xs font-semibold text-tb-ink-muted">{fill(copy.passFlight, { yy })}</span>
        </div>
        <div className="grid grid-cols-3 items-end">
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold uppercase text-tb-ink-subtle">{copy.passFrom}</span>
            <span className="font-mono text-[28px] font-bold leading-none">{THROWBACK_YEAR}</span>
          </div>
          <div className="flex justify-center pb-1 text-tb-blue">
            <PlaneIcon size={26} />
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[11px] font-semibold uppercase text-tb-ink-subtle">{copy.passTo}</span>
            <span className="font-mono text-[28px] font-bold leading-none">{THROWBACK_YEAR + 1}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          {label}
          {field}
          {error ? (
            // tb-danger is made for dark surfaces: on the white pass it sits on a navy plate to stay readable.
            <p id={noteId} role="alert" className="rounded-xl bg-tb-navy px-3 py-2 text-[13px] font-medium leading-snug text-tb-danger">
              {error}
            </p>
          ) : (
            <p id={noteId} className="text-xs text-tb-ink-subtle">
              {copy.cidHint}
            </p>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="mx-3.5 border-t-2 border-dashed border-tb-line" />
      <div className="px-[18px] pb-[18px] pt-3.5">
        <PillButton type="submit" size="lg" fullWidth>
          {submitLabel}
          <ArrowRightIcon />
        </PillButton>
      </div>
    </form>
  );
}
