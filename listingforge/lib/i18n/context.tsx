'use client'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { type Locale, LOCALES, t as translate, type TKey } from './translations'

interface I18nCtx {
  locale: Locale
  setLocale: (l: Locale) => void
  t: (key: TKey) => string
}

const Ctx = createContext<I18nCtx>({
  locale:    'en',
  setLocale: () => {},
  t:         (k) => k,
})

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')

  useEffect(() => {
    const stored = localStorage.getItem('lf_locale') as Locale | null
    if (stored && LOCALES.includes(stored)) setLocaleState(stored)
    else {
      // Auto-detect from browser
      const lang = navigator.language.slice(0, 2) as Locale
      if (LOCALES.includes(lang)) setLocaleState(lang)
    }
  }, [])

  const setLocale = (l: Locale) => {
    setLocaleState(l)
    localStorage.setItem('lf_locale', l)
  }

  const t = (key: TKey) => translate(locale, key)

  return <Ctx.Provider value={{ locale, setLocale, t }}>{children}</Ctx.Provider>
}

export function useI18n() { return useContext(Ctx) }
