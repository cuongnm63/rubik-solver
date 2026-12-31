import { useContext } from 'react'
import { LanguageContext } from './language'

/** Switches to the other language, which it names in that language. */
export function LanguageButton() {
  const { language, setLanguage } = useContext(LanguageContext)
  const other = language === 'vi' ? 'en' : 'vi'
  return (
    <button
      type="button"
      className="language"
      lang={other}
      aria-label={other === 'vi' ? 'Tiếng Việt' : 'English'}
      onClick={() => setLanguage(other)}
    >
      {other.toUpperCase()}
    </button>
  )
}
