import { createContext, useContext } from 'react'
import { en, type Text, vi } from './text'

export type Language = 'en' | 'vi'

export const TEXTS: Record<Language, Text> = { en, vi }

export function chooseLanguage(saved: string | null, phoneLanguage: string): Language {
  if (saved === 'en' || saved === 'vi') return saved
  return phoneLanguage.toLowerCase().startsWith('vi') ? 'vi' : 'en'
}

export const LanguageContext = createContext<{
  language: Language
  setLanguage: (language: Language) => void
}>({ language: 'en', setLanguage: () => {} })

export const useText = (): Text => TEXTS[useContext(LanguageContext).language]
