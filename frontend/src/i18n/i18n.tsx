/**
 * Fournisseur de langue (fr, en, ko) : mémorise le choix (préférence non personnelle), met à jour <html lang>
 * et la langue demandée à l'API.
 *
 * À quoi je sers : donner `t()` et le changement de langue à tous les écrans.
 * Qui m'appelle : App.tsx (fournisseur), tous les composants (useI18n).
 * Ce que je ne fais pas : traduire les contenus du Centre (le serveur les rend déjà traduits).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setApiLanguage } from '../shared/api/client';
import { DEFAULT_LANGUAGE, isLanguage, translate, type Language, type TranslateFunction } from './translate';

const LANGUAGE_STORAGE_KEY = 'kim-language';

interface I18nValue { language: Language; setLanguage: (language: Language) => void; t: TranslateFunction }

const I18nContext = createContext<I18nValue | null>(null);

function detectInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    /* stockage indisponible : on retombe sur la langue du navigateur */
  }
  const browserLanguage = navigator.language.slice(0, 2);
  return isLanguage(browserLanguage) ? browserLanguage : DEFAULT_LANGUAGE;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(detectInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = 'ltr';
    setApiLanguage(language);
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      /* préférence non enregistrée : sans conséquence */
    }
  }, []);

  const value = useMemo<I18nValue>(
    () => ({ language, setLanguage, t: (key, params) => translate(language, key, params) }),
    [language, setLanguage],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n doit être utilisé sous <I18nProvider>.');
  return value;
}
