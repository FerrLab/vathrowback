import { useState, type MouseEvent } from 'react';
import { THROWBACK_YEAR } from '@/lib/edition';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { BrandLockup, LanguageToggle, OrbitRings } from './primitives';
import { CidForm } from './entry/CidForm';
import { DataGapsNotice } from './entry/DataGapsNotice';
import { HeroPreview } from './entry/HeroPreview';
import { Formats, WhatsNew } from './entry/LandingSections';
import { QueueLine } from './entry/QueueLine';
import { RecapTotals } from './entry/RecapTotals';
import { SiteFooter } from './SiteFooter';

export interface LandingProps {
  /** Called with a validated CID (digits only, up to 7). */
  onSubmit: (cid: string) => void;
  /** Already translated. Shown under the CID field. */
  error: string | null;
  /** Throwbacks waiting in the queue right now, or null when unknown. */
  queueCount: number | null;
}

const LINK = 'rounded-sm underline-offset-4 transition-colors hover:text-white hover:underline';

/** Scroll to the section a navigation link points to, without leaving a #hash in the address. */
function scrollToSection(event: MouseEvent<HTMLAnchorElement>) {
  const target = document.getElementById(event.currentTarget.hash.slice(1));
  if (!target) return;

  event.preventDefault();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
}

/**
 * The first screen: enter a CID, get a throwback.
 * Phones get the boarding pass; from `lg` up it becomes a full page with the hero, what's new and the share formats.
 */
export function Landing({ onSubmit, error, queueCount }: LandingProps) {
  const { t } = useTranslation();
  const copy = t.entry.landing;
  const [cid, setCid] = useState('');
  const [invalid, setInvalid] = useState(false);

  const changeCid = (value: string) => {
    setCid(value);
    setInvalid(false);
  };

  const submit = () => {
    if (!/^\d{1,7}$/.test(cid)) {
      setInvalid(true);
      return;
    }
    onSubmit(cid);
  };

  // Both layouts are in the page (one is hidden by CSS), so they share the value and the error.
  const form = { cid, onChange: changeCid, onSubmit: submit, error: invalid ? t.common.errors.invalidCid : error };

  return (
    <div className="tb-screen lg:tb-screen-wide relative flex min-h-dvh flex-col overflow-hidden">
      <OrbitRings className="-left-10 -top-[250px] lg:-right-[380px] lg:-top-[420px] lg:left-auto lg:size-[1100px]" />
      {/* Across the whole page, above everything. The page below takes the height that is left. */}
      <DataGapsNotice />

      <div className="relative mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-5 px-5 pb-6 pt-5 lg:max-w-[1200px] lg:gap-0 lg:px-8 lg:py-0">
        <header className="flex h-11 shrink-0 items-center justify-between gap-4 lg:h-auto lg:flex-wrap lg:py-6">
          <BrandLockup logo="wordmark" size="md" />
          <div className="flex flex-wrap items-center gap-7">
            <nav aria-label={copy.nav} className="hidden flex-wrap items-center gap-7 text-[15px] font-medium text-tb-muted lg:flex">
              <a href="#new" onClick={scrollToSection} className={LINK}>
                {copy.navNew}
              </a>
              <a href="#formats" onClick={scrollToSection} className={LINK}>
                {copy.navFormats}
              </a>
              <a href="#about" onClick={scrollToSection} className={LINK}>
                {copy.navAbout}
              </a>
            </nav>
            <LanguageToggle />
          </div>
        </header>

        <main className="flex flex-col">
          <section className="flex flex-col lg:flex-row lg:flex-wrap lg:items-center lg:gap-12 lg:pb-[88px] lg:pt-14">
            <div className="flex flex-col gap-5 lg:min-w-0 lg:flex-[1_1_480px]">
              <div className="mt-[30px] flex flex-col gap-1.5 lg:mt-0 lg:gap-5">
                <span className="tb-eyebrow text-tb-mint lg:text-[13px] lg:tracking-[.16em]">{copy.eyebrow}</span>
                <h1 className="font-extrabold">
                  <span className="tb-text-gradient block text-[clamp(104px,34vw,132px)] leading-[0.86] tracking-[-0.05em] lg:hidden">{THROWBACK_YEAR}</span>
                  <span className="hidden text-[clamp(3rem,6vw,5.5rem)] leading-[0.98] tracking-[-0.04em] lg:block">
                    {fill(copy.title, { year: THROWBACK_YEAR })} <span className="bg-linear-to-r from-tb-azure to-tb-green bg-clip-text text-transparent">{copy.titleAccent}</span>
                  </span>
                </h1>
                <p className="mt-2 max-w-[320px] text-[17px] leading-[1.45] text-tb-muted lg:hidden">{copy.tagline}</p>
                <p className="hidden max-w-[520px] text-[19px] leading-normal text-tb-muted lg:block">{copy.lead}</p>
              </div>

              <CidForm variant="pass" className="lg:hidden" {...form} />
              <CidForm variant="inline" className="hidden lg:flex" {...form} />
              <QueueLine count={queueCount} />
              <RecapTotals />
            </div>

            <HeroPreview className="hidden lg:block" />
          </section>

          <WhatsNew className="hidden lg:flex" />
          <Formats className="hidden lg:flex" />
        </main>

        <SiteFooter id="about" lead={copy.footerNote} className="mt-auto" />
      </div>
    </div>
  );
}
