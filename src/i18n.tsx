import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { DECK_META, type DeckKey } from './data/cards';
import { cardToEnglish, DECK_SUBTITLE_EN, DECK_TITLE_EN } from './data/cardsEn';

/** th = Thai only, en = English only, bi = Thai with English under each card */
export type Lang = 'th' | 'en' | 'bi';

const LANG_STORAGE_KEY = 'logline_card_game_lang_v1';

function loadLang(): Lang {
  try {
    const v = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (v === 'th' || v === 'en' || v === 'bi') return v;
  } catch {
    // storage unavailable: fall back to Thai
  }
  return 'th';
}

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Interface text: English in "en", Thai in "th" and "bi". */
  L: (th: string, en: string) => string;
  /** Card text in the main language (English only in "en"). */
  cardMain: (th: string) => string;
  /** Second line under a card in "bi" mode, otherwise null. */
  cardSub: (th: string) => string | null;
  deckTitle: (key: DeckKey) => string;
  deckSubtitle: (key: DeckKey) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(loadLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
    document.documentElement.lang = next === 'en' ? 'en' : 'th';
  }, []);

  const value = useMemo<LangContextValue>(() => {
    const isEn = lang === 'en';
    return {
      lang,
      setLang,
      L: (th, en) => (isEn ? en : th),
      cardMain: (th) => (isEn ? cardToEnglish(th) : th),
      cardSub: (th) => {
        if (lang !== 'bi') return null;
        const en = cardToEnglish(th);
        return en !== th ? en : null;
      },
      deckTitle: (key) => (isEn ? DECK_TITLE_EN[key] : DECK_META[key].title),
      deckSubtitle: (key) => (isEn ? DECK_SUBTITLE_EN[key] : DECK_META[key].subtitle),
    };
  }, [lang, setLang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LangProvider');
  return ctx;
}
