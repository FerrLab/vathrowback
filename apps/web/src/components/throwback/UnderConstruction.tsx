import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/contact';
import { THROWBACK_YEAR } from '@/lib/edition';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { ConstructionScene } from './construction/ConstructionScene';
import { BrandLockup, InstagramIcon, LanguageToggle, OrbitRings, PillLink } from './primitives';
import { Interpolate } from './RichText';
import { SiteFooter } from './SiteFooter';

/**
 * A NOTAM is how a real airport announces a closed runway, in capitals and abbreviations
 * ("CLSD DUE WIP" is how one says "closed due to work in progress"). NOTAMs are written in
 * English everywhere, so this line is not translated. It is decoration: the sentences below
 * say the same in plain words.
 */
const NOTAM = `RECAP ${THROWBACK_YEAR} RWY CLSD DUE WIP. EXPECT FURTHER CLEARANCE VIA INSTAGRAM ${INSTAGRAM_HANDLE.toUpperCase()}.`;

/**
 * Shown instead of the site while the staff have it closed: cranes and excavators at work,
 * and where to watch for the opening.
 */
export function UnderConstruction() {
  const { t } = useTranslation();
  const copy = t.entry.construction;

  return (
    <div className="tb-screen lg:tb-screen-wide relative min-h-dvh overflow-hidden">
      <OrbitRings size={900} className="-left-[420px] -top-[360px] hidden lg:block" />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[1180px] flex-col gap-6 p-5 lg:px-10 lg:py-8">
        <header className="flex h-11 shrink-0 items-center justify-between">
          <BrandLockup logo="wordmark" />
          <LanguageToggle />
        </header>

        <main className="flex grow flex-col items-center justify-center gap-7 lg:flex-row-reverse lg:gap-14">
          <ConstructionScene className="max-w-[560px] lg:max-w-none lg:flex-1" />

          <div className="flex w-full max-w-[460px] flex-col items-center gap-4 text-center lg:items-start lg:text-left">
            <p className="tb-eyebrow text-tb-mint">{copy.eyebrow}</p>

            <h1 className="text-[36px] font-extrabold leading-[1.05] tracking-[-0.02em] lg:text-[56px]">
              {copy.title} <span className="tb-text-gradient">{copy.titleAccent}</span>
            </h1>

            <p className="text-[15px] leading-normal text-tb-muted lg:text-[17px]">{fill(copy.lead, { year: THROWBACK_YEAR })}</p>

            <p aria-hidden="true" className="tb-chip w-full rounded-xl px-3.5 py-2.5 text-left font-mono text-[11px] leading-relaxed text-tb-mint lg:text-xs">
              {NOTAM}
            </p>

            <p className="text-[15px] leading-normal text-tb-soft lg:text-[17px]">
              <Interpolate
                text={copy.follow}
                values={{
                  handle: (
                    <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="rounded-sm font-bold text-white underline decoration-tb-green decoration-2 underline-offset-4 hover:text-tb-mint">
                      {INSTAGRAM_HANDLE}
                    </a>
                  ),
                }}
              />
            </p>

            <PillLink href={INSTAGRAM_URL} size="lg" className="max-lg:w-full">
              <InstagramIcon size={22} />
              {fill(copy.button, { handle: INSTAGRAM_HANDLE })}
            </PillLink>

            <p className="text-[13px] leading-normal text-tb-subtle">{copy.reopens}</p>
          </div>
        </main>

        <SiteFooter className="shrink-0" />
      </div>
    </div>
  );
}
