import { DEFAULT_APP_LANGUAGE, type AppLanguageCode } from '@/constants/languages'
import { CONTENT, type ContentOverlay, type ItemOverlay } from '@/locales/content'

/**
 * The text of the data files in the app language. The data files (data/*.json) are the English text; the other
 * languages only list the fields they translate, by item id (see locales/content). A field that is not translated
 * stays English, so a language can be added a few files at a time.
 */

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** `base` with the fields of `overlay` on top. Objects are merged field by field; anything else is replaced. */
function mergeFields<T>(base: T, overlay: ItemOverlay): T {
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) }
  for (const [key, value] of Object.entries(overlay)) {
    if (value === undefined) continue
    const current = result[key]
    result[key] = isPlainObject(value) && isPlainObject(current) ? mergeFields(current, value) : value
  }
  return result as T
}

/** One item with its translated fields. The same object comes back when the language translates nothing of it. */
export function localizeItem<T extends { id: string }>(item: T, overlay?: Record<string, ItemOverlay>): T {
  const fields = overlay?.[item.id]
  return fields ? mergeFields(item, fields) : item
}

export const localizeList = <T extends { id: string }>(items: readonly T[], overlay?: Record<string, ItemOverlay>): T[] =>
  overlay ? items.map((item) => localizeItem(item, overlay)) : [...items]

/** What the app language translates of the data files (nothing for English). */
export const getContentOverlay = (language: AppLanguageCode): ContentOverlay | undefined => CONTENT[language]

/** Builds something once per language and keeps it, so the same objects come back on every render. */
export function perLanguage<T>(build: (language: AppLanguageCode) => T): (language?: AppLanguageCode) => T {
  const cache = new Map<AppLanguageCode, T>()
  return (language = DEFAULT_APP_LANGUAGE) => {
    let value = cache.get(language)
    if (value === undefined) {
      value = build(language)
      cache.set(language, value)
    }
    return value
  }
}
