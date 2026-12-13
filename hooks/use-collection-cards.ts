import { useCollections } from '@/hooks/use-collections'
import { useLocalizedDuas } from '@/hooks/use-localized-data'
import { useSpecialOccasions } from '@/hooks/use-special-occasions'
import { getDuasInCollection, orderCollections } from '@/lib/collection-utils'
import { isBuiltInDuaId } from '@/redux/reducers/duasSlice'
import { useMemo } from 'react'

/**
 * Every collection as a card shows it (Home and Search collections): in the order the user arranged them, with how many
 * duas it holds. The collections of the special occasions that are on are pinned to the first place.
 */
export function useCollectionCards() {
  const duas = useLocalizedDuas()
  const { collections, order, userCollections } = useCollections()
  const { collections: pinned } = useSpecialOccasions()

  return useMemo(() => {
    const pinnedIds = pinned.map((collection) => collection.id)
    const cards = orderCollections([...pinned, ...collections], order, pinnedIds).map((col) => {
      const inCollection = getDuasInCollection(col.id, duas, userCollections)
      return {
        ...col,
        pinned: pinnedIds.includes(col.id),
        count: inCollection.length,
        hasUserCreated: !!col.isUserCreated || inCollection.some((d) => !isBuiltInDuaId(d.id)),
        allPreMade: !col.isUserCreated && inCollection.every((d) => isBuiltInDuaId(d.id)),
      }
    })
    return { cards, pinned, pinnedIds }
  }, [pinned, collections, order, userCollections, duas])
}

export type CollectionCardItem = ReturnType<typeof useCollectionCards>['cards'][number]
