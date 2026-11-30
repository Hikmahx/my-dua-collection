import { DestructiveDialog } from '@/components/collection-edit/destructive-dialog'
import { useT } from '@/hooks/use-t'
import type { TFunction } from '@/locales'

interface DeleteCollectionDialogProps {
  visible: boolean
  collectionName: string
  /** How many duas are in the collection (they stay in the dua library). */
  duaCount: number
  onDelete: () => void
  onKeep: () => void
}

const keepSentence = (count: number, t: TFunction) => {
  if (count === 0) return ''
  if (count === 1) return t('deleteCollection.keepOne')
  return t('deleteCollection.keepMany', { count })
}

/**
 * "Delete <name>?" – asks before a collection is deleted. Deleting removes the collection and its
 * order, never the duas. Tapping outside or the back button keeps the collection.
 */
export function DeleteCollectionDialog({ visible, collectionName, duaCount, onDelete, onKeep }: DeleteCollectionDialogProps) {
  const t = useT()

  return (
    <DestructiveDialog
      visible={visible}
      title={t('deleteCollection.title', { name: collectionName })}
      body={`${t('deleteCollection.body')}${keepSentence(duaCount, t)}`}
      confirmLabel={t('deleteCollection.confirm')}
      keepLabel={t('deleteCollection.keep')}
      onConfirm={onDelete}
      onKeep={onKeep}
    />
  )
}
