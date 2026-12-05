import { getFavoriteDuas } from '@/lib/favorites'
import { localizeDuas } from '@/lib/localized-data'
import type { RootState } from '@/redux/store'
import { createSelector } from '@reduxjs/toolkit'

/** Every dua, with the title and info of the pre-made ones in the app language. Use it to show duas; read `state.duas.items` to save or compare them. */
export const selectLocalizedDuas = createSelector(
  [(state: RootState) => state.duas.items, (state: RootState) => state.settings.appLanguage],
  localizeDuas,
)

/** The favorite duas in the order the user arranged them, in the app language. */
export const selectFavoriteDuas = createSelector(
  [selectLocalizedDuas, (state: RootState) => state.duas.favoriteOrder],
  getFavoriteDuas,
)
