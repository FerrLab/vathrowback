import { createContext, useContext } from 'react';
import { en, type Translations } from './translations/en';
import { pt } from './translations/pt';

export type Language = 'en' | 'pt';

export const translations: Record<Language, Translations> = {
  en,
  pt,
};

export const languageNames: Record<Language, string> = {
  en: 'English',
  pt: 'Português',
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

export const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: en,
});

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};

export const detectBrowserLanguage = (): Language => {
  const browserLang = navigator.language.split('-')[0];
  if (browserLang === 'pt') return 'pt';
  return 'en';
};
