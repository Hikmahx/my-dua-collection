import { ShareSheet } from '@/components/share/share-sheet'
import type { CardSource } from '@/hooks/use-share-card'
import type { Dua } from '@/redux/reducers/duasSlice'
import { useMemo } from 'react'

interface ShareCollectionSheetProps {
  visible: boolean
  collectionId: string
  collectionName: string
  /** The duas of the collection, as the Collection screen lists them. */
  duas: Dua[]
  /** Only collections the user made can be sent to kindred (`isEditableCollection`). */
  kindredAllowed: boolean
  onClose: () => void
}

/**
 * The Share sheet of the Collection screen: the same sheet as a dua's, sending the whole collection to kindred
 * (each gets a pending share) or sharing its card, which lists the duas in it.
 */
export function ShareCollectionSheet({ visible, collectionId, collectionName, duas, kindredAllowed, onClose }: ShareCollectionSheetProps) {
  const source = useMemo<CardSource>(() => ({ kind: 'collection', name: collectionName, duas }), [collectionName, duas])

  return (
    <ShareSheet
      visible={visible}
      onClose={onClose}
      source={source}
      target={{ type: 'collection', id: collectionId }}
      kindredAllowed={kindredAllowed}
      available={{ showTransliteration: false, showTranslation: false, showReference: false }}
    />
  )
}
