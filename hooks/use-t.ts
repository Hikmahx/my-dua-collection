import { useAppLanguage } from '@/hooks/use-localized-data'
import { makeT, type TFunction } from '@/locales'
import { useMemo } from 'react'

/** The app's text in the language chosen in Settings: const t = useT(); t('settings.title'). */
export function useT(): TFunction {
  const language = useAppLanguage()
  return useMemo(() => makeT(language), [language])
}
