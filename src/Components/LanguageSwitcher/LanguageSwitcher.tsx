import { useAppTranslation } from '@project/i18n'

/**
 * Language Switcher Component
 * Allows users to toggle between Indonesian (id) and English (en)
 *
 * Usage:
 *   <LanguageSwitcher />
 *
 * The component uses the i18n hook to access current language and change language.
 * Language preference is automatically stored in localStorage and persists across sessions.
 */
export default function LanguageSwitcher() {
  const { currentLanguage, changeLanguage } = useAppTranslation()

  const handleLanguageChange = async (lang: 'en' | 'id') => {
    if (lang !== currentLanguage) {
      await changeLanguage(lang)
      // Optional: show notification that language changed
    }
  }

  const handleEnglish = () => {
    void handleLanguageChange('en')
  }

  const handleIndonesian = () => {
    void handleLanguageChange('id')
  }

  return (
    <div className="language-switcher">
      <button
        type="button"
        onClick={handleEnglish}
        className={`language-btn ${currentLanguage === 'en' ? 'active' : ''}`}
        aria-label="Switch to English"
        title="English"
      >
        EN
      </button>
      <button
        type="button"
        onClick={handleIndonesian}
        className={`language-btn ${currentLanguage === 'id' ? 'active' : ''}`}
        aria-label="Switch to Indonesian"
        title="Bahasa Indonesia"
      >
        ID
      </button>
    </div>
  )
}
