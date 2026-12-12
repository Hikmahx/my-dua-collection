/** The list without `item` when it is in it, otherwise with `item` added at the end (a tick box that was tapped). */
export const toggleInList = <T>(list: readonly T[], item: T): T[] =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item]

/** `items` in the order of `ids` (the whole new order): unknown ids are dropped and items left out go last. */
export function reorderById<T extends { id: string }>(items: readonly T[], ids: readonly string[]): T[] {
  const byId = new Map(items.map((item) => [item.id, item]))
  return normalizeOrder(
    items.map((item) => item.id),
    ids,
  ).flatMap((id) => {
    const item = byId.get(id)
    return item ? [item] : []
  })
}

/**
 * `order` tidied up to match `ids`: ids that are no longer in `ids` (or appear twice) are dropped, and ids missing from
 * `order` (new, or never arranged) go at the end in the order of `ids`. The one rule behind every list the user arranges
 * themselves (the favorites, the collections on Home).
 */
export function normalizeOrder(ids: readonly string[], order: readonly string[]): string[] {
  const wanted = new Set(ids)
  const seen = new Set<string>()
  const result: string[] = []
  for (const id of [...order, ...ids]) {
    if (wanted.has(id) && !seen.has(id)) {
      seen.add(id)
      result.push(id)
    }
  }
  return result
}
