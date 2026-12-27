import { normalizeOrder } from '@/lib/list'
import type { Dua } from '@/redux/reducers/duasSlice'

/**
 * The ids of the favorite duas in the order the user arranged them. `order` is the saved order:
 * duas in it that are no longer favorites (and repeats) are dropped, and favorites missing from
 * it (just favorited, or never ordered) go at the end in the order of `duas`. An id that matches no dua on
 * this device is kept: it may be a newer built-in dua, and dropping it would sync the loss to other devices.
 */
export const normalizeFavoriteOrder = (duas: Dua[], order: string[]): string[] =>
  normalizeOrder(
    [...duas.filter((dua) => dua.isFavorite).map((dua) => dua.id), ...getUnknownIds(duas, order)],
    order,
  )

/** The ids in `ids` that match no dua on this device. */
export function getUnknownIds(duas: Dua[], ids: string[]): string[] {
  const known = new Set(duas.map((dua) => dua.id))
  return ids.filter((id) => !known.has(id))
}

/** The favorite duas in the user's order (what the Favorites screen lists and the Dua screen swipes through). */
export function getFavoriteDuas(duas: Dua[], order: string[]): Dua[] {
  const byId = new Map(duas.map((dua) => [dua.id, dua]))
  return normalizeFavoriteOrder(duas, order).flatMap((id) => {
    const dua = byId.get(id)
    return dua ? [dua] : []
  })
}
