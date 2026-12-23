import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import {
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  MESSAGE_PAIRS,
  UI_TEXT,
  DYNAMIC_PATTERNS
} from './messages'

// Map tra cứu nhanh 2 chiều
const VI_TO_EN = new Map()
const EN_TO_VI = new Map()

MESSAGE_PAIRS.forEach(([vi, en]) => {
  const v = vi.trim()
  const e = en.trim()
  VI_TO_EN.set(v, e)
  EN_TO_VI.set(e, v)
  EN_TO_VI.set(e.toLowerCase(), v)
  VI_TO_EN.set(v.toLowerCase(), e)
})

const readStoredLanguage = () => {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return SUPPORTED_LANGUAGES.includes(saved) ? saved : DEFAULT_LANGUAGE
  } catch {
    return DEFAULT_LANGUAGE
  }
}

let activeLanguage = readStoredLanguage()

export const getCurrentLanguage = () => activeLanguage

export const setCurrentLanguage = (nextLang) => {
  const normalized = SUPPORTED_LANGUAGES.includes(nextLang) ? nextLang : DEFAULT_LANGUAGE
  activeLanguage = normalized
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized)
    } catch {
      // ignore storage quota errors
    }
    document.documentElement.lang = normalized
    window.dispatchEvent(new CustomEvent('qllo:language-change', { detail: normalized }))
  }
  return normalized
}

export const localizeMessage = (message, targetLang = activeLanguage) => {
  if (typeof message !== 'string') return message
  const trimmed = message.trim()
  if (!trimmed) return message

  const lang = SUPPORTED_LANGUAGES.includes(targetLang) ? targetLang : activeLanguage

  if (lang === 'en') {
    if (VI_TO_EN.has(trimmed)) return VI_TO_EN.get(trimmed)
    if (VI_TO_EN.has(trimmed.toLowerCase())) return VI_TO_EN.get(trimmed.toLowerCase())
    for (const p of DYNAMIC_PATTERNS) {
      const m = trimmed.match(p.vi)
      if (m) return p.toEn(m)
    }
  } else {
    if (EN_TO_VI.has(trimmed)) return EN_TO_VI.get(trimmed)
    if (EN_TO_VI.has(trimmed.toLowerCase())) return EN_TO_VI.get(trimmed.toLowerCase())
    for (const p of DYNAMIC_PATTERNS) {
      const m = trimmed.match(p.en)
      if (m) return p.toVi(m)
    }
  }

  return message
}

const LanguageContext = createContext({
  lang: DEFAULT_LANGUAGE,
  setLang: () => {},
  toggleLang: () => {},
  t: (key) => key,
  lm: (msg) => msg
})

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getCurrentLanguage)

  useEffect(() => {
    document.documentElement.lang = lang
    const onExternalChange = (e) => {
      if (SUPPORTED_LANGUAGES.includes(e?.detail)) {
        setLangState(e.detail)
      }
    }
    window.addEventListener('qllo:language-change', onExternalChange)
    return () => window.removeEventListener('qllo:language-change', onExternalChange)
  }, [lang])

  const setLang = useCallback((nextLang) => {
    const normalized = setCurrentLanguage(nextLang)
    setLangState(normalized)
  }, [])

  const toggleLang = useCallback(() => {
    setLang(lang === 'vi' ? 'en' : 'vi')
  }, [lang, setLang])

  const t = useCallback((key) => {
    return UI_TEXT[lang]?.[key] ?? UI_TEXT.vi[key] ?? key
  }, [lang])

  const lm = useCallback((msg) => localizeMessage(msg, lang), [lang])

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, lm }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => useContext(LanguageContext)
