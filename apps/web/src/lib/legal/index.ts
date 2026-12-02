import type { Language } from '@/lib/i18n';
import { privacy } from './privacy';
import { terms } from './terms';
import type { LegalDocument, LegalDocumentId } from './types';

export { LEGAL_DETAILS, legalValues } from './details';
export type { LegalDocument, LegalDocumentId, LegalSection } from './types';

/** Where each legal page lives. */
export const LEGAL_PATHS: Record<LegalDocumentId, string> = {
  privacy: '/privacy',
  terms: '/terms',
};

export const legalDocuments: Record<LegalDocumentId, Record<Language, LegalDocument>> = { privacy, terms };
