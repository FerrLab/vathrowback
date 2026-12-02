/**
 * A legal text, as the Legal page renders it.
 * Sentences may use the {placeholders} of legalValues(): {operator}, {legalName}, {registration},
 * {site}, {email}, {retention}, {law}.
 */
export interface LegalDocument {
  title: string;
  /** One or two sentences under the title: what the page is about, in plain words. */
  summary: string;
  sections: LegalSection[];
}

export interface LegalSection {
  heading: string;
  /** In order: a string is a paragraph, a list of strings is a bulleted list. */
  body: (string | string[])[];
}

export type LegalDocumentId = 'privacy' | 'terms';
