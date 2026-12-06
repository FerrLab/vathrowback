import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BrandLockup, ChevronLeftIcon, LanguageToggle } from '@/components/throwback/primitives';
import { SiteFooter } from '@/components/throwback/SiteFooter';
import { useTranslation } from '@/lib/i18n';
import { fill, formatDate } from '@/lib/format';
import { LEGAL_DETAILS, LEGAL_PATHS, legalDocuments, legalValues, type LegalDocumentId } from '@/lib/legal';

/**
 * The privacy policy or the terms of service. The texts live in lib/legal, one file per
 * document with both languages; this page only lays them out.
 */
const Legal = ({ document: id }: { document: LegalDocumentId }) => {
  const { t, language } = useTranslation();
  const copy = t.common.footer;
  const text = legalDocuments[id][language];
  const values = legalValues(language);
  const other: LegalDocumentId = id === 'privacy' ? 'terms' : 'privacy';

  useEffect(() => {
    const previous = window.document.title;
    window.document.title = `${text.title} | ${t.common.vatsim} ${t.common.brand}`;
    window.scrollTo(0, 0);
    return () => {
      window.document.title = previous;
    };
  }, [text.title, t.common.vatsim, t.common.brand]);

  return (
    <div className="tb-screen lg:tb-screen-wide min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[760px] flex-col gap-6 px-5 py-5 lg:py-8">
        <header className="flex h-11 shrink-0 items-center justify-between gap-4">
          <Link to="/" aria-label={copy.home} className="rounded-lg">
            <BrandLockup logo="wordmark" />
          </Link>
          <LanguageToggle />
        </header>

        <main className="tb-glass flex flex-col gap-7 rounded-[28px] p-6 lg:p-10">
          <div className="flex flex-col gap-2">
            <span className="tb-eyebrow text-tb-mint">{copy.legal}</span>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] lg:text-5xl">{text.title}</h1>
            <p className="font-mono text-xs text-tb-subtle">{fill(copy.effective, { date: formatDate(LEGAL_DETAILS.effectiveDate, language) })}</p>
            <p className="mt-2 text-[17px] leading-relaxed text-tb-soft">{fill(text.summary, values)}</p>
          </div>

          {text.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-3">
              <h2 className="text-xl font-bold tracking-[-0.01em]">{section.heading}</h2>
              {section.body.map((block, index) =>
                typeof block === 'string' ? (
                  <p key={index} className="text-[15px] leading-relaxed text-tb-muted">
                    {fill(block, values)}
                  </p>
                ) : (
                  <ul key={index} className="flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-tb-muted marker:text-tb-green">
                    {block.map((item) => (
                      <li key={item}>{fill(item, values)}</li>
                    ))}
                  </ul>
                ),
              )}
            </section>
          ))}

          <nav className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/12 pt-6 text-[15px] font-semibold">
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-sm text-white hover:text-tb-mint">
              <ChevronLeftIcon size={18} />
              {copy.home}
            </Link>
            <Link to={LEGAL_PATHS[other]} className="rounded-sm text-tb-sky underline-offset-2 hover:text-white hover:underline">
              {copy[other]}
            </Link>
          </nav>
        </main>

        <SiteFooter className="lg:border-t-0 lg:pt-0" />
      </div>
    </div>
  );
};

export default Legal;
