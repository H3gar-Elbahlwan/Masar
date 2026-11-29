import i18next from 'i18next'
import ar from '../locales/ar.json'
import en from '../locales/en.json'
import type { Lang } from '../types'

/**
 * Interface strings (buttons, labels, messages) live in src/locales/{en,ar}.json.
 * Content such as track names or quiz questions is data and is kept as [English, Arabic] pairs in
 * src/data until it comes from the database (M5-M7).
 *
 * Only the core i18next library is used: AppProvider already re-renders everything when the language
 * changes, so react-i18next would add a dependency without adding value here.
 */
const instance = i18next.createInstance()

void instance.init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: 'en',
  fallbackLng: 'en',
  initAsync: false, // resources are bundled, so initialise synchronously
  interpolation: { escapeValue: false }, // React already escapes
  returnEmptyString: false,
})

export type TranslateOptions = Record<string, string | number>

export function translate(lang: Lang, key: string, options?: TranslateOptions): string {
  return instance.t(key, { lng: lang, ...options })
}

export const SUPPORTED_LANGUAGES: readonly Lang[] = ['en', 'ar']
export const translationKeys = (lang: Lang): string[] => Object.keys(lang === 'ar' ? ar : en)
