import type { AppLanguageCode } from '@/constants/languages'

/** A date in the app language, e.g. "3 Dec 2026" ("3 Dec" with `withYear` false). */
export const formatDate = (date: Date, language: AppLanguageCode, withYear = true): string =>
  date.toLocaleDateString(language, { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' as const } : {}) })
