import { useEffect, useRef, useState } from 'react'

import { Check, ChevronDown } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'

type LanguageCode = 'en' | 'id'

// ─── Flags (inline SVG so they render on every OS, unlike emoji flags) ───────

const FlagUK: React.FC = () => (
  <svg viewBox="0 0 60 40" className="h-4 w-6 rounded-sm" aria-hidden="true">
    <rect width="60" height="40" fill="#012169" />
    <path d="M0 0l60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
    <path d="M0 0l60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3" />
    <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
    <path d="M30 0v40M0 20h60" stroke="#C8102E" strokeWidth="8" />
  </svg>
)

const FlagID: React.FC = () => (
  <svg
    viewBox="0 0 60 40"
    className="h-4 w-6 rounded-sm ring-1 ring-gray-300"
    aria-hidden="true"
  >
    <rect width="60" height="20" fill="#E70011" />
    <rect y="20" width="60" height="20" fill="#fff" />
  </svg>
)

interface LanguageOption {
  code: LanguageCode
  /** Shown in the language's own name, as is standard for language pickers */
  name: string
  Flag: React.FC
}

const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', Flag: FlagUK },
  { code: 'id', name: 'Bahasa', Flag: FlagID },
]

interface LanguageSwitcherProps {
  /** Called after the language has changed */
  onChange?: ((lang: LanguageCode) => void) | undefined
}

/**
 * Language dropdown: flag + code on the button, flag + native name per option.
 * The choice is stored in localStorage by the i18n language detector.
 */
export default function LanguageSwitcher({ onChange }: LanguageSwitcherProps) {
  const { t, currentLanguage, changeLanguage } = useAppTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // The detector can report a regional code such as `en-US`
  const activeCode: LanguageCode = currentLanguage.startsWith('id')
    ? 'id'
    : 'en'
  const active = LANGUAGES.find((item) => item.code === activeCode)

  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  const select = (code: LanguageCode) => {
    setIsOpen(false)
    buttonRef.current?.focus()
    if (code === activeCode) return
    void changeLanguage(code).then(() => {
      onChange?.(code)
    })
  }

  if (!active) return null

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`${t('common.changeLanguage')}: ${active.name}`}
        onClick={() => {
          setIsOpen((prev) => !prev)
        }}
        className="flex items-center gap-2 rounded-md border border-gray-200 px-2.5 py-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 focus:ring-2 focus:ring-primary-300 focus:outline-none"
      >
        <active.Flag />
        <span className="font-medium uppercase">{active.code}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 text-gray-500 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <ul
          role="menu"
          className="absolute right-0 z-50 mt-1 w-52 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg"
        >
          {LANGUAGES.map(({ code, name, Flag }) => (
            <li key={code} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={code === activeCode}
                lang={code}
                onClick={() => {
                  select(code)
                }}
                className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none ${
                  code === activeCode
                    ? 'font-medium text-primary-700'
                    : 'text-gray-700'
                }`}
              >
                <Flag />
                <span className="flex-1">{name}</span>
                {code === activeCode && (
                  <Check className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
