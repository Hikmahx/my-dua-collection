import type { CollectionIconKey } from '@/components/icons/collection-icons'
import { NEW_COLLECTION_ICON_KEY } from '@/constants/collections'
import type { TFunction } from '@/locales'
import type { NewCollectionDraft } from '@/redux/reducers/duasSlice'

export interface CollectionChoiceRow {
  id: string
  name: string
  iconKey: CollectionIconKey
  subtitle: string
}

/**
 * The rows of a "pick a collection" sheet: the user's collections, then the new ones that are only drafts so far.
 * A draft whose collection has been created in the meantime (the sheet is still sliding down after Save) is already
 * one of the user's collections, so it is left out: listing it twice would give two rows the same key.
 */
export function collectionChoiceRows(
  userCollections: readonly { id: string; name: string; iconKey: CollectionIconKey; duaIds: readonly string[] }[],
  drafts: readonly NewCollectionDraft[],
  t: TFunction,
): CollectionChoiceRow[] {
  return [
    ...userCollections.map((collection) => ({
      id: collection.id,
      name: collection.name,
      iconKey: collection.iconKey,
      subtitle: t('collection.duaCount', { count: collection.duaIds.length }),
    })),
    ...drafts
      .filter((draft) => !userCollections.some((collection) => collection.id === draft.id))
      .map((draft) => ({ id: draft.id, name: draft.name, iconKey: NEW_COLLECTION_ICON_KEY, subtitle: t('saveToCollection.newNote') })),
  ]
}
