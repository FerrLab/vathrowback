import { CONTACT_EMAIL } from '@/lib/contact';
import { DATA_DELETION_DATE } from '@/lib/edition';
import { formatDate } from '@/lib/format';
import type { Language } from '@/lib/i18n';

/**
 * The facts the privacy policy and the terms of service are written around.
 * FerrLab is in Brazil: it follows the LGPD there and the GDPR for people in Europe.
 */
export const LEGAL_DETAILS = {
  /** Who runs the service and decides how the data is used: the name people know. */
  operator: 'FerrLab',
  operatorUrl: 'https://ferrlab.com',
  /** The company behind that name, as registered in Brazil (razão social and CNPJ). */
  legalName: 'KEWYN DA COSTA FERREIRA LTDA',
  // TODO: fill in the CNPJ of the new company before publishing.
  registration: '[preencher]',
  site: 'vatrecap.ferrlab.com',
  /** Where members write about their data or the terms. */
  contactEmail: CONTACT_EMAIL,
  /** The day these texts take effect (YYYY-MM-DD), shown at the top of both pages. */
  effectiveDate: '2027-01-01',
};

const GOVERNING_LAW: Record<Language, string> = {
  en: 'the laws of Brazil',
  pt: 'as leis do Brasil',
};

/** Completes "…are kept {retention}." The date comes from the edition (lib/edition.ts). */
const RETENTION: Record<Language, (date: string) => string> = {
  en: (date) => `until ${date}. On that date, all of it is deleted`,
  pt: (date) => `até ${date}. Nessa data, tudo é excluído`,
};

/** Values for the {placeholders} of the legal texts, in one language. */
export function legalValues(language: Language): Record<string, string> {
  return {
    operator: LEGAL_DETAILS.operator,
    legalName: LEGAL_DETAILS.legalName,
    registration: LEGAL_DETAILS.registration,
    site: LEGAL_DETAILS.site,
    email: LEGAL_DETAILS.contactEmail,
    retention: RETENTION[language](formatDate(DATA_DELETION_DATE, language)),
    law: GOVERNING_LAW[language],
  };
}
