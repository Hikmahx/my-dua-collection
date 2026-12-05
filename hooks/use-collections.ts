import { getCollectionName, getSpecialCollection, type CollectionDef, type UserCollection } from '@/constants/collections'
import { useAppLanguage } from '@/hooks/use-localized-data'
import { getAllCollections } from '@/lib/collection-utils'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

/**
 * Every collection (pre-made and the user's own), with a name lookup that knows about both (and about the special occasions' collections). `collections` lists the
 * pre-made ones first; `order` is the order the user arranged them in on Home (use `orderCollections`).
 */
export function useCollections() {
  const userCollections = useSelector((state: RootState) => state.collections.items)
  const order = useSelector((state: RootState) => state.collections.order)
  const language = useAppLanguage()

  return useMemo(() => {
    const collections = getAllCollections(userCollections, language)
    return {
      userCollections: userCollections as UserCollection[],
      collections,
      order,
      getName: (id: string) => getCollectionName(id, userCollections, language),
      find: (id: string): CollectionDef | undefined => collections.find((c) => c.id === id) ?? getSpecialCollection(id, language),
    }
  }, [userCollections, order, language])
}
