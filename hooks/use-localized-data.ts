import { getLocalizedData } from '@/lib/localized-data'
import { selectLocalizedDuas } from '@/redux/selectors'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

/** The language of the app's own text, chosen in Settings. It also decides the language of the pre-made content. */
export const useAppLanguage = () => useSelector((state: RootState) => state.settings.appLanguage)

/** The data files (collections, articles, Names of Allah, special occasions) in the app language. */
export function useLocalizedData() {
  const language = useAppLanguage()
  return useMemo(() => getLocalizedData(language), [language])
}

/** Every dua, with the title and info of the pre-made ones in the app language (see `selectLocalizedDuas`). */
export const useLocalizedDuas = () => useSelector(selectLocalizedDuas)
