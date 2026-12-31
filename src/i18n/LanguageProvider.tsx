import { type ReactNode, useEffect, useState } from 'react'
import { chooseLanguage, LanguageContext } from './language'

const STORAGE_KEY = 'rubik-language'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(() =>
    chooseLanguage(localStorage.getItem(STORAGE_KEY), navigator.language),
  )

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <LanguageContext
      value={{
        language,
        setLanguage: (chosen) => {
          localStorage.setItem(STORAGE_KEY, chosen)
          setLanguage(chosen)
        },
      }}
    >
      {children}
    </LanguageContext>
  )
}
