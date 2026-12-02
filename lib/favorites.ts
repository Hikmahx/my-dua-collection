import { normalizeOrder } from '@/lib/list'
import type { Dua } from '@/redux/reducers/duasSlice'

/**
 * The ids of the favorite duas in the order the user arranged them. `order` is the saved order:
 * ids in it that are no longer favorites (or appear twice) are dropped, and favorites missing from
 * it (just favorited, or never ordered) go at the end in the order of `duas`.
 */
export const normalizeFavoriteOrder = (duas: Dua[], order: string[]): string[] =>
  normalizeOrder(
    duas.filter((dua) => dua.isFavorite).map((dua) => dua.id),
    order,
  )

/** The favorite duas in the user's order (what the Favorites screen lists and the Dua screen swipes through). */
export function getFavoriteDuas(duas: Dua[], order: string[]): Dua[] {
  const byId = new Map(duas.map((dua) => [dua.id, dua]))
  return normalizeFavoriteOrder(duas, order).flatMap((id) => {
    const dua = byId.get(id)
    return dua ? [dua] : []
  })
}
