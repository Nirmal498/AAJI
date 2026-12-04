import { useTranslation } from 'react-i18next'
import type { i18n as I18nInstance } from 'i18next'

type TranslationFunction = (
  key: string,
  options?: Record<string, unknown>
) => string

interface UseAppTranslationReturn {
  changeLanguage: (lang: 'en' | 'id') => Promise<void>
  currentLanguage: string
  i18n: I18nInstance
  isEnglish: boolean
  isIndonesian: boolean
  t: TranslationFunction
}

/**
 * Custom hook for using i18n translations and language switching
 * Usage:
 *   const { t } = useAppTranslation()
 *   const translated = t('common.appName')
 *   await useAppTranslation().changeLanguage('id')
 */
export const useAppTranslation = (): UseAppTranslationReturn => {
  const { t, i18n } = useTranslation()

  return {
    changeLanguage: async (lang: 'en' | 'id') => {
      await i18n.changeLanguage(lang)
    },
    currentLanguage: i18n.language,
    i18n,
    isEnglish: i18n.language === 'en',
    isIndonesian: i18n.language === 'id',
    t: (key: string, options?: Record<string, unknown>) =>
      t(key, options ?? {}),
  }
}

/**
 * Get current language from localStorage or browser
 */
export const getCurrentLanguage = (): 'en' | 'id' => {
  const stored = localStorage.getItem('i18nextLng')
  if (stored === 'en' || stored === 'id') {
    return stored
  }
  return 'en' // default to English
}

/**
 * Set language in localStorage
 */
export const setLanguage = (lang: 'en' | 'id'): void => {
  localStorage.setItem('i18nextLng', lang)
}
