import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/lib/i18n';
import { LEGAL_DETAILS, LEGAL_PATHS } from '@/lib/legal';
import { Interpolate } from './RichText';

const LINK = 'rounded-sm text-tb-sky underline-offset-2 hover:text-white hover:underline';

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={LINK}>
      {children}
    </a>
  );
}

interface SiteFooterProps {
  id?: string;
  className?: string;
  /** An extra sentence shown first, on wide screens only. */
  lead?: string;
}

/**
 * The footer of the landing and legal pages: where the data comes from, what is not counted,
 * who makes Recap, and the links to the privacy policy and the terms of service.
 */
export function SiteFooter({ id, className, lead }: SiteFooterProps) {
  const { t } = useTranslation();
  const copy = t.common.footer;

  return (
    <footer id={id} className={cn('flex flex-col gap-3 text-center text-xs leading-relaxed text-tb-subtle lg:border-t lg:border-white/12 lg:pb-10 lg:pt-7 lg:text-left lg:text-[13px]', className)}>
      {lead && <p className="hidden text-sm text-tb-muted lg:block">{lead}</p>}

      <div className="flex flex-col gap-1">
        <p>
          <Interpolate
            text={copy.data}
            values={{
              statsim: <External href="https://statsim.net">StatSim</External>,
              ourairports: <External href="https://ourairports.com">OurAirports</External>,
            }}
          />
        </p>
        <p>{copy.flightPlans}</p>
        <p>
          <Interpolate text={copy.independent} values={{ ferrlab: <External href={LEGAL_DETAILS.operatorUrl}>{LEGAL_DETAILS.operator}</External> }} />
        </p>
      </div>

      <nav aria-label={copy.legal} className="flex flex-wrap justify-center gap-x-4 gap-y-1 lg:justify-start">
        <Link to={LEGAL_PATHS.privacy} className={LINK}>
          {copy.privacy}
        </Link>
        <Link to={LEGAL_PATHS.terms} className={LINK}>
          {copy.terms}
        </Link>
      </nav>
    </footer>
  );
}
